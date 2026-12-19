import { isCustomId } from './recipeShape.js';

// TheMealDB serves smaller copies of each photo at /small (~200px) and /medium
// (~350px). Custom recipes use any image address the user gave, so it is used as is.
export function sizedThumb(recipe, size) {
  if (!recipe || !recipe.thumb) return '';
  return isCustomId(recipe.id) ? recipe.thumb : `${recipe.thumb}/${size}`;
}

// srcset for TheMealDB photos: the browser picks the smallest file that is sharp
// enough for the slot (small ≈ 200px, medium ≈ 350px, large ≈ 700px).
// `largest` caps the size: cards stop at medium. Why: phones have dense screens, so
// for a ~380px card the browser chose the 700px photo (75–116 kB each), which made the
// first card the slowest thing on the page (Lighthouse LCP). 350px is sharp enough
// for a card; the recipe page keeps the large photo.
export function thumbSrcSet(recipe, largest) {
  if (!recipe || !recipe.thumb || isCustomId(recipe.id)) return undefined;
  const sizes = [`${recipe.thumb}/small 200w`, `${recipe.thumb}/medium 350w`];
  if (largest !== 'medium') sizes.push(`${recipe.thumb}/large 700w`);
  return sizes.join(', ');
}
