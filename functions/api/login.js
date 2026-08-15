import { issueCookie, json } from '../_lib/auth.js';

export async function onRequest(context) {
  if (context.request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }
  try {
    const body = await context.request.json();
    if (body.password && body.password === context.env.CMS_PASSWORD) {
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: {
          'content-type': 'application/json',
          'set-cookie': await issueCookie(context.env),
        },
      });
    }
    return json({ error: 'Invalid password' }, 401);
  } catch (e) {
    return json({ error: 'Invalid request' }, 400);
  }
}
