import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Page, PageTitle, Lead } from '../components/ui.js';
import { StatusMessage } from '../components/StatusMessage.jsx';
import { useDocumentTitle } from '../components/useDocumentTitle.js';
import { RecipeCard } from '../features/recipes/RecipeCard.jsx';
import { Grid, SkeletonGrid } from '../features/recipes/RecipeGrid.jsx';
import { selectFavourites, selectFavouritesStatus } from '../features/favourites/favouritesSlice.js';
import { useFavourites } from '../features/favourites/useFavourites.js';
import { selectSync } from '../features/sync/syncSlice.js';

// Favourites come from the live listener: saving a recipe in another tab or on
// another device shows up here without a reload. Each favourite stores a small copy
// of the recipe, so this page needs no API calls.
export function FavouritesPage() {
  useDocumentTitle('Favourites');
  const favourites = useSelector(selectFavourites);
  const status = useSelector(selectFavouritesStatus);
  const sync = useSelector(selectSync);
  const { idSet, toggleFavourite } = useFavourites();

  let content;
  if (sync.mode === 'failed') {
    content = <StatusMessage kind="error" title="Favourites could not be loaded">{sync.error}</StatusMessage>;
  } else if (status !== 'ready') {
    content = <SkeletonGrid count={4} />;
  } else if (favourites.length === 0) {
    content = (
      <StatusMessage kind="empty" title="No favourites yet">
        Tap the heart on any recipe to keep it here. <Link to="/">Find recipes</Link>
      </StatusMessage>
    );
  } else {
    content = (
      <Grid>
        {favourites.map(function renderCard(recipe, index) {
          return (
            <li key={recipe.id}>
              <RecipeCard recipe={recipe} isFavourite={idSet.has(recipe.id)} onToggleFavourite={toggleFavourite} priority={index < 2} />
            </li>
          );
        })}
      </Grid>
    );
  }

  return (
    <Page id="main">
      <PageTitle>Favourites</PageTitle>
      <Lead>
        {status === 'ready' && favourites.length > 0
          ? `${favourites.length} saved recipe${favourites.length === 1 ? '' : 's'}, newest first.`
          : 'Recipes you save appear here, in every open tab.'}
      </Lead>
      {content}
    </Page>
  );
}
