// Client-side paging. TheMealDB returns everything at once with no paging, so the
// browser shows 12 at a time with a "Show 12 more" button (accessible, and the
// footer stays reachable, unlike infinite scroll).
export const PAGE_SIZE = 12;

export function nextVisibleCount(current, total) {
  return Math.min(current + PAGE_SIZE, Math.max(total, PAGE_SIZE));
}

export function hasMore(visibleCount, total) {
  return visibleCount < total;
}

export function remaining(visibleCount, total) {
  return Math.max(0, total - visibleCount);
}
