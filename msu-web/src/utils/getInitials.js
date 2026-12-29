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
  'bg-slate-100 dark:bg-zinc-800 text-[#20387b] dark:text-blue-300',
  'bg-blue-50 dark:bg-blue-950/60 text-[#20387b] dark:text-blue-300',
  'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300',
  'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200',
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

