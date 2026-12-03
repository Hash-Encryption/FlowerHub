const RESERVED = new Set(['admin', 'demo', 'login', 'claim', 'api', 'assets']);

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export async function onRequestGet(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const parts = url.pathname.split('/').filter(Boolean);

  // Only rewrite root /:slug storefront pages
  if (parts.length !== 1 || RESERVED.has(parts[0]) || parts[0].includes('.')) {
    return next();
  }

  const res = await next();
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) return res;

  try {
    const slug = encodeURIComponent(parts[0]);
    const apiRes = await fetch(
      `${env.SUPABASE_URL}/rest/v1/public_shops?slug=eq.${slug}&select=name_ar,name_en,city,logo_url`,
      { headers: { apikey: env.SUPABASE_ANON_KEY } }
    );
    const [shop] = await apiRes.json();
    if (!shop) return res;

    const rawTitle = shop.name_en ? `${shop.name_ar} • ${shop.name_en}` : shop.name_ar;
    const title = escapeHtml(rawTitle);
    const desc = escapeHtml(
      `تصفح الباقات الجاهزة واطلب فوراً عبر واتساب${shop.city ? ` • ${shop.city}` : ''}`
    );
    const img = shop.logo_url ? escapeHtml(shop.logo_url) : '';

    const html = (await res.text())
      .replace(/<title>.*?<\/title>/i, `<title>${title}</title>`)
      .replace(
        '</head>',
        `<meta property="og:title" content="${title}" />
         <meta property="og:description" content="${desc}" />
         ${img ? `<meta property="og:image" content="${img}" />` : ''}
         </head>`
      );

    return new Response(html, { headers: res.headers });
  } catch {
    return res;
  }
}
