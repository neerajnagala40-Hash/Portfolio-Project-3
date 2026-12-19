import { isCustomId } from './recipeShape.js';

// TheMealDB serves smaller copies of each photo at /small (~200px) and /medium
// (~350px). Custom recipes use any image address the user gave, so it is used as is.
export function sizedThumb(recipe, size) {
  if (!recipe || !recipe.thumb) return '';
  return isCustomId(recipe.id) ? recipe.thumb : `${recipe.thumb}/${size}`;
}
