export async function loadSections(env) {
  const { results } = await env.jcc_cms.prepare('SELECT name, data FROM sections').all();
  const map = new Map();
  for (const row of results) {
    try {
      map.set(row.name, JSON.parse(row.data));
    } catch (e) {
      // ignore corrupt rows
    }
  }
  return map;
}

export function getValue(sections, key) {
  const dot = key.indexOf('.');
  if (dot <= 0) return undefined;
  const section = sections.get(key.slice(0, dot));
  if (!section) return undefined;
  const field = key.slice(dot + 1);
  return section[field];
}

export async function getSection(env, name) {
  const row = await env.jcc_cms
    .prepare('SELECT name, data, updated_at FROM sections WHERE name = ?')
    .bind(name)
    .first();
  if (!row) return null;
  try {
    return { name: row.name, data: JSON.parse(row.data), updated_at: row.updated_at };
  } catch (e) {
    return { name: row.name, data: {}, updated_at: row.updated_at };
  }
}

export async function putSection(env, name, data) {
  await env.jcc_cms
    .prepare(
      'INSERT INTO sections (name, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(name) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at'
    )
    .bind(name, JSON.stringify(data), Date.now())
    .run();
}

export async function listSectionNames(env) {
  const { results } = await env.jcc_cms.prepare('SELECT name, updated_at FROM sections ORDER BY name').all();
  return results;
}
