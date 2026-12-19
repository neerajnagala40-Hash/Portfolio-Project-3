// Development-only render counter used as evidence that memoised recipe cards don't
// re-render needlessly (read window.__mealmapRenders in the console).
export function countRender(name) {
  if (typeof window === 'undefined') return;
  const counts = window.__mealmapRenders || (window.__mealmapRenders = {});
  counts[name] = (counts[name] || 0) + 1;
}
