import { json } from '../_lib/auth.js';

export async function onRequest(context) {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'content-type': 'application/json',
      'set-cookie': 'jcc_cms=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Secure',
    },
  });
}
