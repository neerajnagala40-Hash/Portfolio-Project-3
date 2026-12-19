// Combining search + filters. TheMealDB filters by ONE value per request
// (filter.php?c=… or ?a=… or ?i=…), so "Chicken + Indian + garlic" means three
// requests whose id lists must be intersected.

export function hasActiveQuery(query) {
  return Boolean(query.text || query.category || query.area || query.ingredient);
}

export function normaliseQuery(query) {
  return {
    text: (query.text || '').trim(),
    category: query.category || '',
    area: query.area || '',
    ingredient: (query.ingredient || '').trim()
  };
}

// Set intersection of recipe lists, keyed by id. O(n + m) per pair instead of a
// nested loop's O(n × m). The smallest list goes first so the Set stays small.
// Order follows the FIRST list given (search results keep their relevance order),
// and fields from every list are merged (search results carry category and area,
// filter results do not).
export function intersectRecipeLists(lists) {
  if (!Array.isArray(lists) || lists.length === 0) {
    return [];
  }
  if (lists.length === 1) {
    return lists[0].slice();
  }
  const bySize = lists.slice().sort(function bySmallest(a, b) { return a.length - b.length; });
  let ids = new Set(bySize[0].map(function getId(r) { return r.id; }));
  for (let i = 1; i < bySize.length; i += 1) {
    const next = new Set();
    for (const recipe of bySize[i]) {
      if (ids.has(recipe.id)) {
        next.add(recipe.id);
      }
    }
    ids = next;
  }
  // Merge fields from all lists (a Map gives O(1) lookups by id).
  const merged = new Map();
  for (const list of lists) {
    for (const recipe of list) {
      if (ids.has(recipe.id)) {
        const before = merged.get(recipe.id) || {};
        merged.set(recipe.id, mergeSummary(before, recipe));
      }
    }
  }
  return lists[0]
    .filter(function keep(r) { return ids.has(r.id); })
    .map(function pick(r) { return merged.get(r.id); });
}

function mergeSummary(a, b) {
  return {
    id: b.id,
    name: a.name || b.name,
    thumb: a.thumb || b.thumb,
    category: a.category || b.category || '',
    area: a.area || b.area || ''
  };
}

// Which requests a query needs. Returned as data so the thunk stays tiny and this
// decision is testable: [{ type: 'search', value }, { type: 'c', value }, …]
export function planRequests(query) {
  const q = normaliseQuery(query);
  const requests = [];
  if (q.text) requests.push({ type: 'search', value: q.text });
  if (q.category) requests.push({ type: 'c', value: q.category });
  if (q.area) requests.push({ type: 'a', value: q.area });
  if (q.ingredient) requests.push({ type: 'i', value: q.ingredient });
  if (requests.length === 0) {
    // No query: TheMealDB returns a starter selection for an empty search.
    requests.push({ type: 'search', value: '' });
  }
  return requests;
}
