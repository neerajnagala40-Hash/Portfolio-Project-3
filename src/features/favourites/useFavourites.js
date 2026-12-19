import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectFavouriteIdSet, toggleFavourite } from './favouritesSlice.js';

// Why useCallback: `toggleFavourite` is passed to every memoised RecipeCard. A new
// function each render would make React.memo useless; this one keeps its identity.
export function useFavourites() {
  const dispatch = useDispatch();
  const idSet = useSelector(selectFavouriteIdSet);
  const toggle = useCallback(function toggle(recipe, isFavourite) {
    dispatch(toggleFavourite({ recipe: recipe, isFavourite: isFavourite }));
  }, [dispatch]);
  return { idSet: idSet, toggleFavourite: toggle };
}
