import axios from 'axios';
import { toOptions } from '../lib/options.js';

// All TheMealDB calls go through one Axios instance.
// Why a 10-second timeout: a hanging request should become a clear "timed out"
// message with a Retry button, not an endless spinner (lesson from Project 2).
const client = axios.create({
  baseURL: 'https://www.themealdb.com/api/json/v1/1/',
  timeout: 10000
});

// TheMealDB answers "nothing found" with { meals: null }, not an empty array.
function mealsOf(response) {
  return Array.isArray(response.data && response.data.meals) ? response.data.meals : [];
}

export const api = {
  searchByName: function searchByName(text, options) {
    return client.get('search.php', { params: { s: text }, signal: options && options.signal }).then(mealsOf);
  },
  filterBy: function filterBy(type, value, options) {
    // type is 'c' (category), 'a' (area/cuisine) or 'i' (main ingredient).
    // TheMealDB expects underscores for spaces in ingredient names.
    const param = type === 'i' ? value.toLowerCase().replace(/\s+/g, '_') : value;
    return client.get('filter.php', { params: { [type]: param }, signal: options && options.signal }).then(mealsOf);
  },
  lookup: function lookup(id, options) {
    return client.get('lookup.php', { params: { i: id }, signal: options && options.signal }).then(function first(response) {
      const meals = mealsOf(response);
      return meals.length > 0 ? meals[0] : null;
    });
  },
  // Returns [{ label, value }]. Why two fields: TheMealDB's cuisine list names a cuisine
  // "Indian" but its filter only answers to the country, "India" (found while testing,
  // 2026-12-19; see INTERVIEW_GUIDE §10). So the label is shown and the value is sent.
  listOptions: function listOptions(type) {
    return client.get('list.php', { params: { [type]: 'list' } }).then(function names(response) {
      return toOptions(type, mealsOf(response));
    });
  }
};
