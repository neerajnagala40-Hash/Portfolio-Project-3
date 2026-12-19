import { memo } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { Card } from '../../components/ui.js';
import { FavouriteButton } from '../favourites/FavouriteButton.jsx';
import { sizedThumb, thumbSrcSet } from '../../lib/images.js';
import { countRender } from '../../lib/renderCounter.js';

function t(name) { return function readToken(p) { return p.theme[name]; }; }

const Article = styled(Card).attrs({ as: 'article' })`
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const Thumb = styled.img`
  width: 100%;
  height: auto; /* the height attribute is only a size hint; aspect-ratio sets the shape */
  aspect-ratio: 1 / 1; /* reserves the space before the image loads (no layout shift) */
  object-fit: cover;
  background: ${t('surfaceAlt')};
`;

const Body = styled.div`
  padding: 0.75rem 0.85rem 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  flex: 1;

  h3 { margin: 0; font-size: 1.05rem; }
  a { color: ${t('text')}; text-decoration: none; }
  a:hover { text-decoration: underline; }
  /* Why: the whole card is clickable, but the link text stays the accessible name. */
  a::after { content: ''; position: absolute; inset: 0; }
  p { margin: 0; color: ${t('textMuted')}; font-size: 0.9rem; }
`;

const FavSlot = styled.div`
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  z-index: 1; /* above the stretched link */
`;


// React.memo: a card re-renders only when its own props change. With "Show 12 more",
// the first 12 cards are untouched. Needs stable props: the parent passes
// `onToggleFavourite` from useCallback and `isFavourite` as a boolean.
function RecipeCardComponent({ recipe, isFavourite, onToggleFavourite, priority }) {
  // Vite removes this whole branch from production builds (import.meta.env.DEV is false).
  if (import.meta.env.DEV) countRender(`card:${recipe.id}`);
  const meta = [recipe.category, recipe.area].filter(Boolean).join(' · ');
  return (
    <Article>
      {recipe.thumb ? (
        <Thumb
          src={sizedThumb(recipe, 'medium')}
          srcSet={thumbSrcSet(recipe, 'medium')}
          sizes="(min-width: 48rem) 18rem, 100vw"
          alt=""
          width="350"
          height="350"
          // The first cards are on screen at once (the largest image on a phone, LCP):
          // load them immediately; the rest wait until scrolled near.
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
        />
      ) : (
        <Thumb as="div" aria-hidden="true" />
      )}
      <Body>
        <h3><Link to={`/recipes/${recipe.id}`}>{recipe.name}</Link></h3>
        {meta ? <p>{meta}</p> : null}
      </Body>
      {onToggleFavourite ? (
        <FavSlot>
          <FavouriteButton recipe={recipe} isFavourite={isFavourite} onToggle={onToggleFavourite} compact />
        </FavSlot>
      ) : null}
    </Article>
  );
}

export const RecipeCard = memo(RecipeCardComponent);
