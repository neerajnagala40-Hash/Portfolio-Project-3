import styled from 'styled-components';
import classNames from 'classnames';

function t(name) { return function readToken(p) { return p.theme[name]; }; }

const Toggle = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.75rem;
  min-width: 2.75rem;
  justify-content: center;
  padding: 0 0.75rem;
  border-radius: 999px;
  border: 2px solid ${t('primary')};
  background: ${t('surface')};
  color: ${t('primary')};
  font-weight: 600;
  cursor: pointer;

  &.is-on { background: ${t('primary')}; color: ${t('onPrimary')}; }
  &.is-compact { padding: 0; }
  .icon { font-size: 1.2rem; line-height: 1; }
`;

// aria-pressed tells screen readers this is an on/off toggle.
export function FavouriteButton({ recipe, isFavourite, onToggle, compact }) {
  function handleClick() {
    onToggle(recipe, isFavourite);
  }
  const label = isFavourite ? `Remove ${recipe.name} from favourites` : `Save ${recipe.name} to favourites`;
  return (
    <Toggle
      type="button"
      onClick={handleClick}
      aria-pressed={isFavourite}
      aria-label={compact ? label : undefined}
      title={compact ? label : undefined}
      className={classNames({ 'is-on': isFavourite, 'is-compact': compact })}
    >
      <span className="icon" aria-hidden="true">{isFavourite ? '♥' : '♡'}</span>
      {compact ? null : <span>{isFavourite ? 'Saved' : 'Save'}</span>}
    </Toggle>
  );
}
