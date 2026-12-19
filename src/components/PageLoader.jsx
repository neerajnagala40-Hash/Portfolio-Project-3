import styled from 'styled-components';

const Holder = styled.div`
  min-height: 60vh; /* reserves space so the footer does not jump (CLS) */
  display: grid;
  place-items: center;
  color: ${function muted(p) { return p.theme.textMuted; }};
`;

export function PageLoader() {
  return <Holder role="status">Loading page…</Holder>;
}
