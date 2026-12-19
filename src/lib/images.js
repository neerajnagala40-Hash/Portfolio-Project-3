import { isCustomId } from './recipeShape.js';

// TheMealDB serves smaller copies of each photo at /small (~200px) and /medium
// (~350px). Custom recipes use any image address the user gave, so it is used as is.
export function sizedThumb(recipe, size) {
  if (!recipe || !recipe.thumb) return '';
  return isCustomId(recipe.id) ? recipe.thumb : `${recipe.thumb}/${size}`;
}

// srcset for TheMealDB photos: the browser picks the smallest file that is sharp
// enough for the slot (small ≈ 200px, medium ≈ 350px, large ≈ 700px).
export function thumbSrcSet(recipe) {
  if (!recipe || !recipe.thumb || isCustomId(recipe.id)) return undefined;
  return `${recipe.thumb}/small 200w, ${recipe.thumb}/medium 350w, ${recipe.thumb}/large 700w`;
}
