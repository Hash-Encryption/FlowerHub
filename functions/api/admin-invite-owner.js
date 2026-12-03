export async function onRequestPost({ request, env }) {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) {
    return Response.json(
      { error: 'Missing SUPABASE_SERVICE_ROLE_KEY in Cloudflare Pages environment' },
      { status: 500 }
    );
  }

  const authHeader = request.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 1. Verify caller identity
  const userRes = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: env.SUPABASE_ANON_KEY,
      Authorization: authHeader,
    },
  });
  if (!userRes.ok) return Response.json({ error: 'Invalid session' }, { status: 401 });
  const caller = await userRes.json();

  // 2. Verify caller is super_admin
  const profRes = await fetch(
    `${env.SUPABASE_URL}/rest/v1/profiles?id=eq.${caller.id}&select=role`,
    {
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      },
    }
  );
  const [profile] = await profRes.json();
  if (profile?.role !== 'super_admin') {
    return Response.json({ error: 'Super Admin required' }, { status: 403 });
  }

  const { email, password, shop_id } = await request.json();
  if (!email || !password || !shop_id) {
    return Response.json({ error: 'Missing email, password, or shop_id' }, { status: 400 });
  }

  // 3. Create confirmed user via Admin API (or find existing user by email)
  const adminHeaders = {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    'Content-Type': 'application/json',
  };

  let ownerId = null;
  const createRes = await fetch(`${env.SUPABASE_URL}/auth/v1/admin/users`, {
    method: 'POST',
    headers: adminHeaders,
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
      email_confirm: true,
    }),
  });

  if (createRes.ok) {
    const created = await createRes.json();
    ownerId = created.id;
  } else {
    // If user already exists, look them up
    const listRes = await fetch(
      `${env.SUPABASE_URL}/auth/v1/admin/users?page=1&per_page=1000`,
      { headers: adminHeaders }
    );
    const listData = await listRes.json();
    const existing = (listData?.users || []).find(
      (u) => u.email?.toLowerCase() === email.trim().toLowerCase()
    );
    if (!existing) {
      const errBody = await createRes.text();
      return Response.json({ error: errBody || 'Failed to create owner' }, { status: 400 });
    }
    ownerId = existing.id;
  }

  // 4. Link owner_id to the shop
  const linkRes = await fetch(`${env.SUPABASE_URL}/rest/v1/shops?id=eq.${shop_id}`, {
    method: 'PATCH',
    headers: { ...adminHeaders, Prefer: 'return=representation' },
    body: JSON.stringify({ owner_id: ownerId }),
  });

  if (!linkRes.ok) {
    return Response.json({ error: 'Failed to link owner to shop' }, { status: 500 });
  }

  return Response.json({ ok: true, owner_id: ownerId });
}
