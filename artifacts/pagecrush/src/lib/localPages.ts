const KEY = "pagecrush_page_ids";

export function getLocalPageIds(): number[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as number[];
  } catch {
    return [];
  }
}

export function addLocalPageId(id: number): void {
  const ids = getLocalPageIds();
  if (!ids.includes(id)) {
    localStorage.setItem(KEY, JSON.stringify([id, ...ids]));
  }
}

export function removeLocalPageId(id: number): void {
  const ids = getLocalPageIds().filter(i => i !== id);
  localStorage.setItem(KEY, JSON.stringify(ids));
}
