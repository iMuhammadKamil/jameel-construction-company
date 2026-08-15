export async function onRequest(context) {
  const { params, env } = context;
  const key = Array.isArray(params.key) ? params.key.join('/') : params.key;

  if (!key || key.includes('..')) {
    return new Response('Not found', { status: 404 });
  }

  try {
    const object = await env.jcc_cms_images.get(key);
    if (!object) {
      return new Response('Not found', { status: 404 });
    }

    const headers = new Headers();
    headers.set('content-type', object.httpMetadata?.contentType || 'application/octet-stream');
    headers.set('cache-control', 'public, max-age=31536000, immutable');

    return new Response(object.body, { headers });
  } catch (e) {
    return new Response('Storage error', { status: 500 });
  }
}