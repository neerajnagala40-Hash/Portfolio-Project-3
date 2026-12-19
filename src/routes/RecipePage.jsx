import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { Page, PageTitle, Card } from '../components/ui.js';
import { StatusMessage } from '../components/StatusMessage.jsx';
import { useDocumentTitle } from '../components/useDocumentTitle.js';
import {
  fetchRecipeById, selectRecipeDetail, selectRecipeDetailError, selectRecipeDetailStatus
} from '../features/recipes/recipesSlice.js';
import { selectCustomRecipe, selectCustomRecipesStatus } from '../features/custom/customRecipesSlice.js';
import { selectSync } from '../features/sync/syncSlice.js';
import { FavouriteButton } from '../features/favourites/FavouriteButton.jsx';
import { useFavourites } from '../features/favourites/useFavourites.js';
import { AddToPlan } from '../features/planner/AddToPlan.jsx';
import { DeleteCustomRecipe } from '../features/custom/DeleteCustomRecipe.jsx';
import { isCustomId } from '../lib/recipeShape.js';
import { thumbSrcSet } from '../lib/images.js';

function t(name) { return function readToken(p) { return p.theme[name]; }; }

const Layout = styled.div`
  display: grid;
  gap: 1.5rem;
  @media (min-width: 64rem) { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); }
`;

const Hero = styled.img`
  width: 100%;
  height: auto;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  border-radius: 0.5rem;
  background: ${t('surfaceAlt')};
`;

const Meta = styled.p`
  color: ${t('textMuted')};
  margin: -0.5rem 0 1rem;
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
  a { display: inline-flex; align-items: center; min-height: 2.75rem; font-weight: 600; }
`;

const Section = styled(Card).attrs({ as: 'section' })`
  padding: 1rem 1.25rem;
  margin-bottom: 1.25rem;
  h2 { font-size: 1.2rem; margin: 0 0 0.75rem; }
  ul { margin: 0; padding-left: 1.2rem; columns: 2 12rem; }
  li { margin-bottom: 0.3rem; break-inside: avoid; }
  ol { margin: 0; padding-left: 1.4rem; }
  ol li { margin-bottom: 0.75rem; }
  .measure { color: ${t('textMuted')}; }
`;

const Back = styled(Link)`
  display: inline-block;
  margin-bottom: 0.5rem;
`;

const Placeholder = styled.div`
  min-height: 70vh; /* same space as the loaded page, so nothing jumps */
`;

function RecipeBody({ recipe }) {
  const { idSet, toggleFavourite } = useFavourites();
  const meta = [recipe.category, recipe.area, recipe.custom ? 'Your recipe' : ''].filter(Boolean).join(' · ');
  return (
    <>
      <PageTitle>{recipe.name}</PageTitle>
      {meta ? <Meta>{meta}</Meta> : null}
      <Layout>
        <div>
          {recipe.thumb ? <Hero
              src={recipe.thumb}
              srcSet={thumbSrcSet(recipe)}
              sizes="(min-width: 64rem) 28rem, 100vw"
              alt={`Photo of ${recipe.name}`}
              width="700"
              height="700"
              fetchPriority="high" /* the largest image on the page: load it first (LCP) */
            /> : null}
          <Actions>
            <FavouriteButton recipe={recipe} isFavourite={idSet.has(recipe.id)} onToggle={toggleFavourite} />
            {recipe.youtube ? (
              <a href={recipe.youtube} target="_blank" rel="noopener noreferrer">
                Watch the video<span className="visually-hidden"> (opens YouTube in a new tab)</span> ↗
              </a>
            ) : null}
            {recipe.source ? (
              <a href={recipe.source} target="_blank" rel="noopener noreferrer">
                Original recipe<span className="visually-hidden"> (opens in a new tab)</span> ↗
              </a>
            ) : null}
            {recipe.custom ? <DeleteCustomRecipe recipe={recipe} /> : null}
          </Actions>
          <AddToPlan recipe={recipe} />
        </div>
        <div>
          <Section aria-labelledby="ingredients-title">
            <h2 id="ingredients-title">Ingredients ({recipe.ingredients.length})</h2>
            <ul>
              {recipe.ingredients.map(function renderIngredient(ing, index) {
                return (
                  <li key={`${ing.name}-${index}`}>
                    {ing.name}{ing.measure ? <span className="measure"> · {ing.measure}</span> : null}
                  </li>
                );
              })}
            </ul>
          </Section>
          <Section aria-labelledby="steps-title">
            <h2 id="steps-title">Method</h2>
            {recipe.steps.length > 0 ? (
              <ol>
                {recipe.steps.map(function renderStep(step, index) {
                  return <li key={index}>{step}</li>;
                })}
              </ol>
            ) : <p>No method given.</p>}
          </Section>
        </div>
      </Layout>
    </>
  );
}

export function RecipePage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const custom = isCustomId(id);
  const apiRecipe = useSelector(function pickDetail(s) { return selectRecipeDetail(s, id); });
  const status = useSelector(function pickStatus(s) { return selectRecipeDetailStatus(s, id); });
  const error = useSelector(function pickError(s) { return selectRecipeDetailError(s, id); });
  const customRecipe = useSelector(function pickCustom(s) { return selectCustomRecipe(s, id); });
  const customStatus = useSelector(selectCustomRecipesStatus);
  const sync = useSelector(selectSync);
  const recipe = custom ? customRecipe : apiRecipe;

  useDocumentTitle(recipe ? recipe.name : 'Recipe');

  useEffect(function loadRecipe() {
    if (custom) return;
    // Why no abort() in a cleanup here (unlike search): the thunk's `condition` skips
    // a lookup that is already "loading". In development StrictMode mounts twice:
    // aborting the first request made the second one skip, and the page stayed on
    // "Loading…" for ever (see INTERVIEW_GUIDE §10). A finished lookup is cached and
    // useful later, so letting it complete costs nothing.
    dispatch(fetchRecipeById(id));
  }, [id, custom, dispatch]);

  let content;
  if (recipe) {
    content = <RecipeBody recipe={recipe} />;
  } else if (custom && (customStatus === 'ready' || sync.mode === 'failed')) {
    content = <StatusMessage kind="empty" title="Recipe not found">This custom recipe may have been deleted. <Link to="/recipes/new">Create one</Link></StatusMessage>;
  } else if (!custom && status === 'failed') {
    content = error && error.kind === 'not-found'
      ? <StatusMessage kind="empty" title="Recipe not found">There is no recipe with this number. <Link to="/">Back to Discover</Link></StatusMessage>
      : <StatusMessage kind="error" title="This recipe could not be loaded" onRetry={function retry() { dispatch(fetchRecipeById(id)); }}>{error && error.message}</StatusMessage>;
  } else {
    content = <Placeholder><StatusMessage kind="loading">Loading recipe…</StatusMessage></Placeholder>;
  }

  return (
    <Page id="main">
      <Back to="/">← Back to Discover</Back>
      {content}
    </Page>
  );
}
