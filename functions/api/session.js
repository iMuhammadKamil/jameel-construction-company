import { verifyCookie, json } from '../_lib/auth.js';

export async function onRequest(context) {
  const ok = await verifyCookie(context.env, context.request.headers.get('Cookie'));
  return json({ authed: ok });
}
