import styled from 'styled-components';

export const Grid = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 14rem), 1fr));
`;

const SkeletonCard = styled.li`
  border-radius: 0.5rem;
  background: ${function bg(p) { return p.theme.surfaceAlt; }};
  aspect-ratio: 1 / 1.25;
`;

// Placeholders with the cards' shape, so nothing jumps when results arrive (CLS).
export function SkeletonGrid({ count }) {
  const items = [];
  for (let i = 0; i < count; i += 1) {
    items.push(<SkeletonCard key={i} aria-hidden="true" />);
  }
  return <Grid>{items}</Grid>;
}
