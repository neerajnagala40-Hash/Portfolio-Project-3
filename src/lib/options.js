// Turns TheMealDB list.php answers into [{ label, value }] for the filter controls.
// Pure, so it is tested in tests/options.test.js.
export function toOptions(type, items) {
  const seen = new Set();
  const options = [];
  for (const item of items) {
    let label = '';
    let value = '';
    if (type === 'c') { label = item.strCategory; value = item.strCategory; }
    if (type === 'i') { label = item.strIngredient; value = item.strIngredient; }
    if (type === 'a') { label = item.strArea || item.strCountry; value = item.strCountry || item.strArea; }
    label = (label || '').trim();
    value = (value || '').trim();
    if (label && value && !seen.has(value)) {
      seen.add(value);
      options.push({ label: label, value: value });
    }
  }
  return options.sort(function byLabel(a, b) { return a.label.localeCompare(b.label); });
}
