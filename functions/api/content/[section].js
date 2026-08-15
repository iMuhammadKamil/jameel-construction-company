import { json } from '../../_lib/auth.js';
import { getSection, putSection } from '../../_lib/db.js';
import { SECTIONS } from '../../_lib/schema.js';

export async function onRequest(context) {
  const { params, env, request } = context;
  const sectionName = params.section;
  const sectionDef = SECTIONS.find((s) => s.name === sectionName);

  if (request.method === 'GET') {
    const section = await getSection(env, sectionName);
    return json(section || { name: sectionName, data: {}, updated_at: null });
  }

  if (request.method === 'PUT') {
    // Auth check
    const { verifyCookie } = await import('../../_lib/auth.js');
    const ok = await verifyCookie(env, request.headers.get('Cookie'));
    if (!ok) return json({ error: 'Unauthorized' }, 401);

    if (!sectionDef) return json({ error: 'Unknown section' }, 404);

    let body;
    try {
      body = await request.json();
    } catch (e) {
      return json({ error: 'Invalid JSON' }, 400);
    }

    if (!body.data || typeof body.data !== 'object') {
      return json({ error: 'Missing data object' }, 400);
    }

    // Only accept keys defined in the schema (prevents junk/overwrite of unknown fields)
    const allowed = new Set(sectionDef.fields.map((f) => f.key));
    const existing = await getSection(env, sectionName);
    const clean = existing && existing.data && typeof existing.data === 'object' ? { ...existing.data } : {};
    for (const key of Object.keys(body.data)) {
      if (allowed.has(key)) clean[key] = body.data[key];
    }

    await putSection(env, sectionName, clean);
    return json({ ok: true });
  }

  return json({ error: 'Method not allowed' }, 405);
}
