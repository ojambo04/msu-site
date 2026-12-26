/**
 * Extracts 1-2 letter initials from a person's name.
 * Automatically ignores common honorifics/titles (Mr., Ms., Mrs., Dr., Shri, etc.)
 *
 * Examples:
 * - "Mr. P. Daili"       -> "PD"
 * - "Mr. A. Lokho"       -> "AL"
 * - "Mr. Shuli Chakre"   -> "SC"
 * - "Ms. Ashihrii Athine"-> "AA"
 * - "Alexander"          -> "AL"
 *
 * @param {string} name
 * @returns {string}
 */
export const getInitials = (name) => {
  if (!name || typeof name !== 'string') return '?';

  const titles = new Set(['mr', 'mrs', 'ms', 'dr', 'prof', 'shri', 'smt', 'rev']);

  const words = name
    .trim()
    .split(/\s+/)
    .map(w => w.replace(/[^a-zA-Z]/g, ''))
    .filter(Boolean);

  const filtered = words.filter((w, idx) => {
    if (idx === 0 && titles.has(w.toLowerCase())) return false;
    return true;
  });

  const targets = filtered.length > 0 ? filtered : words;

  if (targets.length === 0) return '?';
  if (targets.length === 1) {
    return targets[0].slice(0, 2).toUpperCase();
  }

  return (targets[0][0] + targets[targets.length - 1][0]).toUpperCase();
};

const AVATAR_PALETTES = [
  'bg-gradient-to-br from-[#1e3a8a] via-[#20387b] to-blue-600 text-white',
  'bg-gradient-to-br from-amber-600 via-orange-500 to-amber-500 text-white',
  'bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-500 text-white',
  'bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-500 text-white',
  'bg-gradient-to-br from-rose-700 via-rose-600 to-pink-500 text-white',
  'bg-gradient-to-br from-cyan-700 via-sky-600 to-blue-500 text-white',
  'bg-gradient-to-br from-purple-700 via-purple-600 to-fuchsia-500 text-white',
  'bg-gradient-to-br from-slate-700 via-slate-600 to-blue-700 text-white',
];

/**
 * Returns a deterministic, high-contrast gradient background class for a person's initials avatar.
 *
 * @param {string} name
 * @returns {string}
 */
export const getAvatarColorClass = (name) => {
  if (!name || typeof name !== 'string') return AVATAR_PALETTES[0];
  const normalized = name.trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTES[hash % AVATAR_PALETTES.length];
};

