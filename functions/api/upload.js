import { verifyCookie, json, randomHex } from '../_lib/auth.js';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif'];
const MAX_SIZE = 15 * 1024 * 1024; // 15MB

export async function onRequest(context) {
  const { env, request } = context;

  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const ok = await verifyCookie(env, request.headers.get('Cookie'));
  if (!ok) return json({ error: 'Unauthorized' }, 401);

  let form;
  try {
    form = await request.formData();
  } catch (e) {
    return json({ error: 'Expected multipart form' }, 400);
  }

  const file = form.get('file');
  if (!file || typeof file === 'string') return json({ error: 'No file provided' }, 400);

  if (!ALLOWED_TYPES.includes(file.type)) {
    return json({ error: `Unsupported file type: ${file.type}` }, 400);
  }
  if (file.size > MAX_SIZE) return json({ error: 'File too large (max 15MB)' }, 400);

  const ext = (file.name.match(/\.([a-z0-9]+)$/i) || [])[1] || 'jpg';
  const key = `uploads/${Date.now()}-${randomHex(6)}.${ext}`;

  try {
    await env.jcc_cms_images.put(key, file.stream(), {
      httpMetadata: { contentType: file.type },
    });
  } catch (e) {
    return json({ error: 'Upload failed (R2 may not be activated yet)' }, 500);
  }

  return json({ ok: true, url: `/api/images/${key}` });
}
