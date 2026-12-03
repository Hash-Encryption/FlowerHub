export async function onRequestPost({ request, env }) {
  const form = await request.formData();
  const slug = form.get('slug');
  const pin = form.get('pin');
  const file = form.get('file');

  if (!slug || !pin || !file) {
    return Response.json({ error: 'Missing fields' }, { status: 400 });
  }

  const verify = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/verify_cashier_pin`, {
    method: 'POST',
    headers: {
      apikey: env.SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ p_slug: slug, p_pin: pin }),
  }).then((r) => r.json());

  if (!verify?.ok) {
    return Response.json({ error: 'Invalid PIN' }, { status: 401 });
  }

  const path = `${verify.shop_id}/products/${crypto.randomUUID()}.webp`;
  const upload = await fetch(`${env.SUPABASE_URL}/storage/v1/object/shop-assets/${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': 'image/webp',
    },
    body: await file.arrayBuffer(),
  });

  if (!upload.ok) {
    return Response.json({ error: 'Upload failed' }, { status: 500 });
  }

  return Response.json({
    url: `${env.SUPABASE_URL}/storage/v1/object/public/shop-assets/${path}`,
  });
}
