import { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { Button, Field } from '../../components/ui.js';
import { selectFavourites } from '../favourites/favouritesSlice.js';
import { selectCustomRecipes } from '../custom/customRecipesSlice.js';
import { sizedThumb } from '../../lib/images.js';

function t(name) { return function readToken(p) { return p.theme[name]; }; }

const Dialog = styled.dialog`
  width: min(36rem, calc(100vw - 2rem));
  max-height: min(40rem, calc(100vh - 2rem));
  border: 1px solid ${t('divider')};
  border-radius: 0.75rem;
  background: ${t('surface')};
  color: ${t('text')};
  padding: 1.25rem;
  &::backdrop { background: rgba(0, 0, 0, 0.55); }

  header { display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
  h2 { margin: 0; font-size: 1.2rem; }
  ul { list-style: none; padding: 0; margin: 0.75rem 0 0; display: grid; gap: 0.5rem; }
  li button {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    min-height: 3.5rem;
    padding: 0.4rem;
    border: 1px solid ${t('divider')};
    border-radius: 0.5rem;
    background: ${t('surface')};
    text-align: left;
    cursor: pointer;
  }
  li button:hover { background: ${t('surfaceAlt')}; }
  li img, li .noimg { width: 3rem; height: 3rem; border-radius: 0.35rem; object-fit: cover; background: ${t('surfaceAlt')}; flex: none; }
  h3 { font-size: 0.95rem; margin: 1rem 0 0; color: ${t('textMuted')}; }
`;

// A native <dialog> opened with showModal(): the browser traps focus inside, Esc
// closes it, and focus returns to the button that opened it. No library needed.
export function RecipePicker({ slotLabel, onPick, onClose }) {
  const dialogRef = useRef(null);
  const favourites = useSelector(selectFavourites);
  const custom = useSelector(selectCustomRecipes);
  const [filter, setFilter] = useState('');

  useEffect(function open() {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    // Why no close() in a cleanup: StrictMode runs cleanup + effect again on mount,
    // and close() fires the dialog's "close" event, which told the parent to unmount
    // the picker straight away (it never appeared). Removing the element on unmount
    // closes it anyway. See INTERVIEW_GUIDE §10.
  }, []);

  // useMemo: filtering both lists only when the text or the lists change.
  const groups = useMemo(function filterGroups() {
    const needle = filter.trim().toLowerCase();
    function matches(recipe) { return !needle || recipe.name.toLowerCase().includes(needle); }
    return [
      { title: 'Your recipes', items: custom.filter(matches) },
      { title: 'Favourites', items: favourites.filter(matches) }
    ];
  }, [filter, favourites, custom]);

  const total = groups[0].items.length + groups[1].items.length;

  return (
    <Dialog ref={dialogRef} onClose={onClose} aria-labelledby="picker-title">
      <header>
        <h2 id="picker-title">Choose a recipe for {slotLabel}</h2>
        <Button type="button" $variant="ghost" onClick={function close() { dialogRef.current.close(); }}>Close</Button>
      </header>
      <Field style={{ marginTop: '0.75rem' }}>
        <label htmlFor="picker-filter">Filter</label>
        <input id="picker-filter" type="search" autoFocus value={filter} onChange={function onType(e) { setFilter(e.target.value); }} autoComplete="off" />
      </Field>
      {total === 0 ? (
        <p>
          {favourites.length + custom.length === 0 ? 'Save some favourites or create a recipe first. ' : 'Nothing matches that filter. '}
          <Link to="/" onClick={function close() { dialogRef.current.close(); }}>Find recipes in Discover</Link>
        </p>
      ) : null}
      {groups.map(function renderGroup(group) {
        if (group.items.length === 0) return null;
        return (
          <section key={group.title} aria-label={group.title}>
            <h3>{group.title}</h3>
            <ul>
              {group.items.map(function renderItem(recipe) {
                return (
                  <li key={recipe.id}>
                    <button type="button" onClick={function choose() { onPick(recipe); dialogRef.current.close(); }}>
                      {recipe.thumb ? <img src={sizedThumb(recipe, 'small')} alt="" width="48" height="48" loading="lazy" /> : <span className="noimg" aria-hidden="true" />}
                      <span>{recipe.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </Dialog>
  );
}
