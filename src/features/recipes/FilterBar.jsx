import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styled from 'styled-components';
import classNames from 'classnames';
import { Field, Button } from '../../components/ui.js';
import { fetchFilterOptions, filtersCleared, queryChanged, selectOptions } from './recipesSlice.js';

function t(name) { return function readToken(p) { return p.theme[name]; }; }

const Bar = styled.div`
  display: grid;
  gap: 0.75rem;
  grid-template-columns: 1fr;
  margin-bottom: 0.75rem;
  @media (min-width: 48rem) { grid-template-columns: repeat(3, 1fr); }
`;

const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem; /* reserved so the grid below doesn't jump when chips appear */
  margin-bottom: 1rem;
`;

const Chip = styled.button`
  min-height: 2.25rem;
  padding: 0 0.75rem;
  border-radius: 999px;
  border: 1px solid ${t('border')};
  background: ${t('surfaceAlt')};
  cursor: pointer;
  &.is-active { border-color: ${t('primary')}; color: ${t('primary')}; font-weight: 600; }
`;

function optionLabel(options, value) {
  const match = options.values.find(function same(o) { return o.value === value; });
  return match ? match.label : value;
}

export function FilterBar({ query }) {
  const dispatch = useDispatch();
  const categories = useSelector(function pickCategories(s) { return selectOptions(s, 'categories'); });
  const areas = useSelector(function pickAreas(s) { return selectOptions(s, 'areas'); });
  const ingredients = useSelector(function pickIngredients(s) { return selectOptions(s, 'ingredients'); });
  // Local text for the ingredient box: typing shouldn't search on every key.
  const [ingredientText, setIngredientText] = useState(query.ingredient);

  useEffect(function syncCleared() {
    // When the filter is removed elsewhere (chip or "Clear all"), empty the box too.
    if (query.ingredient === '') setIngredientText('');
  }, [query.ingredient]);

  function handleSelect(event) {
    dispatch(queryChanged({ [event.target.name]: event.target.value }));
  }

  // Why on focus: the ingredient list is large (~600 items with descriptions), so it
  // is only downloaded if someone actually uses this field.
  function loadIngredients() {
    dispatch(fetchFilterOptions('ingredients'));
  }

  function handleIngredient(event) {
    // Apply when the value exactly matches a suggestion, or the field is cleared;
    // otherwise wait for Enter/blur, so we don't search on every keystroke.
    const value = event.target.value;
    setIngredientText(value);
    const exact = ingredients.values.some(function same(o) { return o.value.toLowerCase() === value.toLowerCase(); });
    if ((exact || value === '') && value.trim() !== query.ingredient) {
      dispatch(queryChanged({ ingredient: value }));
    }
  }

  function commitIngredient(event) {
    if (event.type === 'blur' || event.key === 'Enter') {
      if (event.key === 'Enter') event.preventDefault();
      if (event.target.value.trim() !== query.ingredient) {
        dispatch(queryChanged({ ingredient: event.target.value }));
      }
    }
  }

  const active = [
    query.text ? { key: 'text', label: `“${query.text}”` } : null,
    query.category ? { key: 'category', label: optionLabel(categories, query.category) } : null,
    query.area ? { key: 'area', label: optionLabel(areas, query.area) } : null,
    query.ingredient ? { key: 'ingredient', label: `with ${query.ingredient}` } : null
  ].filter(Boolean);

  return (
    <>
      <Bar>
        <Field>
          <label htmlFor="filter-category">Category</label>
          <select id="filter-category" name="category" value={query.category} onChange={handleSelect}>
            <option value="">All categories</option>
            {categories.values.map(function renderOption(o) {
              return <option key={o.value} value={o.value}>{o.label}</option>;
            })}
          </select>
        </Field>
        <Field>
          <label htmlFor="filter-area">Cuisine</label>
          <select id="filter-area" name="area" value={query.area} onChange={handleSelect}>
            <option value="">All cuisines</option>
            {areas.values.map(function renderOption(o) {
              return <option key={o.value} value={o.value}>{o.label}</option>;
            })}
          </select>
        </Field>
        <Field>
          <label htmlFor="filter-ingredient">Main ingredient</label>
          <input
            id="filter-ingredient"
            list="ingredient-options"
            value={ingredientText}
            placeholder="e.g. chicken breast"
            onFocus={loadIngredients}
            onChange={handleIngredient}
            onBlur={commitIngredient}
            onKeyDown={commitIngredient}
            autoComplete="off"
          />
          <datalist id="ingredient-options">
            {ingredients.values.map(function renderOption(o) {
              return <option key={o.value} value={o.value} />;
            })}
          </datalist>
        </Field>
      </Bar>
      <Chips role="group" aria-label="Active filters">
        {active.map(function renderChip(chip) {
          return (
            <Chip
              key={chip.key}
              type="button"
              className={classNames('chip', { 'is-active': true })}
              onClick={function removeOne() { dispatch(queryChanged({ [chip.key]: '' })); }}
              aria-label={`Remove filter ${chip.label}`}
            >
              {chip.label} ✕
            </Chip>
          );
        })}
        {active.length > 1 ? (
          <Button type="button" $variant="ghost" onClick={function clearAll() { dispatch(filtersCleared()); }}>Clear all</Button>
        ) : null}
      </Chips>
    </>
  );
}
