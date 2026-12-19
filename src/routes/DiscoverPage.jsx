import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styled from 'styled-components';
import { Page, PageTitle, Lead, Field, Button } from '../components/ui.js';
import { StatusMessage } from '../components/StatusMessage.jsx';
import { useDocumentTitle } from '../components/useDocumentTitle.js';
import { FilterBar } from '../features/recipes/FilterBar.jsx';
import { RecipeCard } from '../features/recipes/RecipeCard.jsx';
import { Grid, SkeletonGrid } from '../features/recipes/RecipeGrid.jsx';
import {
  searchRecipes, fetchFilterOptions, queryChanged, showMore, queryKey,
  selectRecipes, selectVisibleResults
} from '../features/recipes/recipesSlice.js';
import { useFavourites } from '../features/favourites/useFavourites.js';
import { hasMore, remaining, PAGE_SIZE } from '../lib/paging.js';
import { hasActiveQuery } from '../lib/filters.js';
import { DevProfiler } from '../components/DevProfiler.jsx';

const DEBOUNCE_MS = 400;

const SearchField = styled(Field)`
  margin-bottom: 0.75rem;
  input { font-size: 1.05rem; }
`;

const ResultsInfo = styled.p`
  min-height: 1.5rem; /* reserved: the line exists before the count arrives */
  margin: 0 0 0.75rem;
  color: ${function muted(p) { return p.theme.textMuted; }};
`;

const More = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 1.5rem;
`;

export function DiscoverPage() {
  useDocumentTitle('Discover recipes');
  const dispatch = useDispatch();
  const recipes = useSelector(selectRecipes);
  const visible = useSelector(selectVisibleResults);
  const { idSet, toggleFavourite } = useFavourites();
  const { query, status, error, results, visibleCount, loadedKey } = recipes;

  // The input shows what is typed right away; the store (and the search) only
  // updates after a 400 ms pause. useRef keeps the timer between renders without
  // causing re-renders itself.
  const [text, setText] = useState(query.text);
  const timerRef = useRef(null);

  useEffect(function debounceText() {
    if (text.trim() === query.text) return undefined;
    timerRef.current = setTimeout(function applyText() {
      dispatch(queryChanged({ text: text }));
    }, DEBOUNCE_MS);
    // Cleanup: each keystroke cancels the previous timer.
    return function cancelTimer() { clearTimeout(timerRef.current); };
  }, [text, query.text, dispatch]);

  useEffect(function syncClearedText() {
    // The text chip or "Clear all" empties the query; mirror that in the box.
    if (query.text === '') setText('');
  }, [query.text]);

  useEffect(function loadOptions() {
    dispatch(fetchFilterOptions('categories'));
    dispatch(fetchFilterOptions('areas'));
  }, [dispatch]);

  const key = queryKey(query);
  const alreadyLoaded = status === 'succeeded' && loadedKey === key;

  useEffect(function runSearch() {
    // Coming "Back" from a recipe: results are still in the store, so no request.
    if (alreadyLoaded) return undefined;
    const request = dispatch(searchRecipes(query));
    // Cleanup aborts the request if the query changes or the page closes, so a
    // stale response never arrives late (the slice also checks the request id).
    return function cancelSearch() { request.abort(); };
    // Why `key` and not `query`: the key is a string, so the effect re-runs only when
    // the query's content changes, not whenever a new object with the same values appears.
  }, [key, dispatch]);

  function handleSubmit(event) {
    // Enter searches immediately, without waiting for the pause.
    event.preventDefault();
    clearTimeout(timerRef.current);
    dispatch(queryChanged({ text: text }));
  }

  function retry() {
    dispatch(searchRecipes(query));
  }

  let content;
  if (status === 'failed') {
    content = <StatusMessage kind="error" title="Recipes could not be loaded" onRetry={retry}>{error && error.message}</StatusMessage>;
  } else if (status === 'loading' || status === 'idle') {
    content = <SkeletonGrid count={PAGE_SIZE} />;
  } else if (results.length === 0) {
    content = (
      <StatusMessage kind="empty" title="No recipes match">
        {hasActiveQuery(query) ? 'Try a shorter search or remove a filter.' : 'Try searching for a dish.'}
      </StatusMessage>
    );
  } else {
    content = (
      <>
        <DevProfiler id="RecipeGrid">
        <Grid>
          {visible.map(function renderCard(recipe, index) {
            return (
              <li key={recipe.id}>
                <RecipeCard recipe={recipe} isFavourite={idSet.has(recipe.id)} onToggleFavourite={toggleFavourite} priority={index < 2} />
              </li>
            );
          })}
        </Grid>
        </DevProfiler>
        {hasMore(visibleCount, results.length) ? (
          <More>
            <Button type="button" onClick={function more() { dispatch(showMore()); }}>
              Show {Math.min(PAGE_SIZE, remaining(visibleCount, results.length))} more
            </Button>
          </More>
        ) : null}
      </>
    );
  }

  return (
    <Page id="main">
      <PageTitle>Discover recipes</PageTitle>
      <Lead>Search by name, or narrow down by category, cuisine and main ingredient.</Lead>
      <form role="search" onSubmit={handleSubmit}>
        <SearchField>
          <label htmlFor="search-text">Search recipes</label>
          <input
            id="search-text"
            type="search"
            value={text}
            onChange={function onType(event) { setText(event.target.value); }}
            placeholder="e.g. lasagne, curry, pancakes"
            autoComplete="off"
          />
        </SearchField>
      </form>
      <FilterBar query={query} />
      <h2 className="visually-hidden">Results</h2>
      <ResultsInfo aria-live="polite">
        {status === 'succeeded' && results.length > 0
          ? `Showing ${visible.length} of ${results.length} recipe${results.length === 1 ? '' : 's'}`
          : ''}
      </ResultsInfo>
      {content}
    </Page>
  );
}
