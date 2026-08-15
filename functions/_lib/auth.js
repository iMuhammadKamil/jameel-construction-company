const encoder = new TextEncoder();

export async function signValue(secret, value) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(value));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function randomHex(bytes) {
  const buf = crypto.getRandomValues(new Uint8Array(bytes));
  return Array.from(buf).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function issueCookie(env) {
  const expiry = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const payload = `${expiry}.${randomHex(24)}`;
  const sig = await signValue(env.CMS_PASSWORD, payload);
  return `jcc_cms=${payload}.${sig}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}; Secure`;
}

export async function verifyCookie(env, cookieHeader) {
  if (!cookieHeader) return false;
  const match = cookieHeader.match(/(?:^|;\s*)jcc_cms=([^;]+)/);
  if (!match) return false;
  const cookie = match[1];
  const idx = cookie.lastIndexOf('.');
  if (idx < 0) return false;
  const payload = cookie.slice(0, idx);
  const sig = cookie.slice(idx + 1);
  const expected = await signValue(env.CMS_PASSWORD, payload);
  if (sig !== expected) return false;
  const expiry = Number(payload.split('.')[0]);
  return !isNaN(expiry) && expiry > Date.now();
}

export function authRequired(handler) {
  return async (context) => {
    const ok = await verifyCookie(context.env, context.request.headers.get('Cookie'));
    if (!ok) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      });
    }
    return handler(context);
  };
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}
