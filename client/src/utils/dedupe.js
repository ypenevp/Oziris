export function normalizeTitle(title = "") {
  return title
    .toLocaleLowerCase("bg-BG")
    .replace(/[„“”"'«»()[\]{}.,;:!?–—-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function dedupeBy(items, keyOf, isBetter) {
  const best = new Map();
  for (const item of items) {
    const key = keyOf(item);
    const current = best.get(key);
    if (!current || isBetter(item, current)) best.set(key, item);
  }
  return items.filter((item) => best.get(keyOf(item)) === item);
}
