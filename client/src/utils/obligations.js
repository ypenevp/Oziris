export function splitObligations(items = []) {
  const open = [];
  const done = [];
  const seen = new Set();
  for (const item of items) {
    if (item.completed) done.push(item);
    else open.push(item);
  }
  const rank = (i) => (i.overdue ? 0 : i.dueDate ? 1 : 2);
  open.sort((a, b) => rank(a) - rank(b) || (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
  const firstOpen = open.filter((i) => !seen.has(i.resultId) && seen.add(i.resultId));
  const lastDone = new Map();
  for (const item of done) lastDone.set(item.resultId, item);
  return { open: firstOpen, done: [...lastDone.values()] };
}

export function nextOpenOccurrence(items = [], resultId) {
  return splitObligations(items.filter((i) => i.resultId === resultId)).open[0] ?? null;
}
