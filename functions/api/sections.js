import { json } from '../_lib/auth.js';
import { SECTIONS } from '../_lib/schema.js';

export async function onRequest(context) {
  return json({ sections: SECTIONS.map((s) => ({ name: s.name, label: s.label, fieldCount: s.fields.length })) });
}
