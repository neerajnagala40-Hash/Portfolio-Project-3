import { splitSteps } from './recipeShape.js';

// Validation for the "create custom recipe" form. Pure, so it is tested directly and
// the same limits as firestore.rules are enforced before anything is sent.
export const LIMITS = {
  nameMin: 3, nameMax: 80, textMax: 40, instructionsMin: 20, instructionsMax: 5000,
  ingredientsMax: 30, ingredientNameMax: 60, measureMax: 40
};

function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === 'https:';
  } catch (error) {
    return false;
  }
}

function clean(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function cleanIngredients(rows) {
  return (rows || [])
    .map(function trimRow(row) { return { name: clean(row.name), measure: clean(row.measure) }; })
    .filter(function hasName(row) { return row.name.length > 0; });
}

export function validateRecipe(values) {
  const errors = {};
  const name = clean(values.name);
  const instructions = clean(values.instructions);
  const ingredients = cleanIngredients(values.ingredients);

  if (name.length < LIMITS.nameMin) errors.name = `Give the recipe a name of at least ${LIMITS.nameMin} characters.`;
  else if (name.length > LIMITS.nameMax) errors.name = `Keep the name under ${LIMITS.nameMax} characters.`;

  if (clean(values.category).length > LIMITS.textMax) errors.category = `Keep this under ${LIMITS.textMax} characters.`;
  if (clean(values.area).length > LIMITS.textMax) errors.area = `Keep this under ${LIMITS.textMax} characters.`;

  if (instructions.length < LIMITS.instructionsMin) errors.instructions = `Describe the method in at least ${LIMITS.instructionsMin} characters.`;
  else if (instructions.length > LIMITS.instructionsMax) errors.instructions = `Keep the method under ${LIMITS.instructionsMax} characters.`;

  if (ingredients.length === 0) errors.ingredients = 'Add at least one ingredient.';
  else if (ingredients.length > LIMITS.ingredientsMax) errors.ingredients = `Use at most ${LIMITS.ingredientsMax} ingredients.`;
  else if (ingredients.some(function tooLong(i) { return i.name.length > LIMITS.ingredientNameMax || i.measure.length > LIMITS.measureMax; })) {
    errors.ingredients = `Keep ingredient names under ${LIMITS.ingredientNameMax} and amounts under ${LIMITS.measureMax} characters.`;
  }

  const thumb = clean(values.thumb);
  if (thumb && !isHttpsUrl(thumb)) errors.thumb = 'Use a full image address starting with https://';

  const youtube = clean(values.youtube);
  if (youtube && !(isHttpsUrl(youtube) && /(^|\.)(youtube\.com|youtu\.be)$/.test(new URL(youtube).hostname))) {
    errors.youtube = 'Use a YouTube link starting with https://';
  }

  return { valid: Object.keys(errors).length === 0, errors: errors };
}

// "custom-" + time + random part, e.g. "custom-mj3k2a-x7q2". Time and randomness are
// passed in so tests are repeatable.
export function makeCustomId(now, random) {
  const randomPart = Math.floor(random * 36 ** 4).toString(36).padStart(4, '0');
  return `custom-${now.toString(36)}-${randomPart}`;
}

export function buildCustomRecipe(values, id) {
  const instructions = clean(values.instructions);
  return {
    id: id,
    name: clean(values.name),
    thumb: clean(values.thumb),
    category: clean(values.category),
    area: clean(values.area),
    instructions: instructions,
    steps: splitSteps(instructions),
    ingredients: cleanIngredients(values.ingredients),
    youtube: clean(values.youtube),
    source: '',
    tags: [],
    custom: true
  };
}
