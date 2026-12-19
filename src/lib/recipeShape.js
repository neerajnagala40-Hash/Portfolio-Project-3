// Converts TheMealDB's raw shape (strMeal, strIngredient1…20, strMeasure1…20) into
// the small shapes MealMap uses everywhere. Why: the rest of the app never sees the
// API's odd field names, so switching APIs would only change this file.

function clean(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Summary: what a recipe card needs. Filter results only have id, name and thumb.
export function toSummary(meal) {
  return {
    id: String(meal.idMeal),
    name: clean(meal.strMeal),
    thumb: clean(meal.strMealThumb),
    category: clean(meal.strCategory),
    // Newer TheMealDB records sometimes have only strCountry.
    area: clean(meal.strArea) || clean(meal.strCountry)
  };
}

export function splitSteps(instructions) {
  return clean(instructions)
    .split(/\r?\n+/)
    .map(function trimLine(line) { return line.replace(/^\s*(step\s*\d+[:.)]?|\d+[.)])\s*/i, '').trim(); })
    .filter(function notEmpty(line) { return line.length > 0; });
}

export function toRecipe(meal) {
  const ingredients = [];
  for (let i = 1; i <= 20; i += 1) {
    const name = clean(meal[`strIngredient${i}`]);
    if (name) {
      ingredients.push({ name: name, measure: clean(meal[`strMeasure${i}`]) });
    }
  }
  return {
    ...toSummary(meal),
    instructions: clean(meal.strInstructions),
    steps: splitSteps(meal.strInstructions),
    ingredients: ingredients,
    youtube: clean(meal.strYoutube),
    source: clean(meal.strSource),
    tags: clean(meal.strTags).split(',').map(clean).filter(Boolean),
    custom: false
  };
}

// Custom recipes use ids starting with "custom-" so they never clash with TheMealDB's
// numeric ids, and the app knows to read them from Firestore, not the API.
export function isCustomId(id) {
  return typeof id === 'string' && id.startsWith('custom-');
}

// The small copy stored in a planner slot or a favourite. Why ingredients in the
// slot: the shopping list can be built without 21 extra API calls.
export function toPlanEntry(recipe) {
  return {
    id: recipe.id,
    name: recipe.name,
    thumb: recipe.thumb || '',
    ingredients: (recipe.ingredients || []).map(function copy(ing) {
      return { name: ing.name, measure: ing.measure || '' };
    })
  };
}

export function toFavourite(recipe) {
  return {
    id: recipe.id,
    name: recipe.name,
    thumb: recipe.thumb || '',
    category: recipe.category || '',
    area: recipe.area || ''
  };
}
