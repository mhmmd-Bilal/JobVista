// Escape user text before putting it in a RegExp: names like "C++" or "Node.js (Express)" must match literally.
export const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Normalise input that may be one name or a list, then insert only the names that are new.
 * Matching is case-insensitive, both against the database and within the submitted batch.
 * Returns { added: [docs], skipped: [names] }.
 */
export async function bulkAddByName(Model, field, input) {
  const raw = Array.isArray(input) ? input : [input];
  const seen = new Set();
  const names = [];
  const skipped = [];

  for (const value of raw) {
    const name = String(value ?? '').trim().replace(/\s+/g, ' ');
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) {
      skipped.push(name);
      continue;
    }
    seen.add(key);
    names.push(name);
  }

  if (names.length === 0) return { added: [], skipped };

  const existing = await Model.find({
    [field]: { $in: names.map((n) => new RegExp(`^${escapeRegex(n)}$`, 'i')) },
  }).select(field);
  const taken = new Set(existing.map((doc) => String(doc[field]).toLowerCase()));

  const fresh = names.filter((n) => !taken.has(n.toLowerCase()));
  skipped.push(...names.filter((n) => taken.has(n.toLowerCase())));

  const added = fresh.length ? await Model.insertMany(fresh.map((n) => ({ [field]: n }))) : [];
  return { added, skipped };
}
