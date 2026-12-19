import styled from 'styled-components';
import { Button } from './ui.js';

const Box = styled.div`
  padding: 2rem 1rem;
  text-align: center;
  color: ${function muted(p) { return p.theme.textMuted; }};
  p { margin: 0 0 1rem; }
  strong { color: ${function text(p) { return p.theme.text; }}; display: block; margin-bottom: 0.25rem; }
`;

// One component for the three states every external call needs: loading, empty and
// error-with-Retry (lesson from Project 2: external services fail).
export function StatusMessage({ kind, title, children, onRetry }) {
  // role="status" is announced politely; errors use role="alert" so they are not missed.
  const role = kind === 'error' ? 'alert' : 'status';
  return (
    <Box role={role}>
      {title ? <strong>{title}</strong> : null}
      {children ? <p>{children}</p> : null}
      {onRetry ? <Button type="button" onClick={onRetry}>Try again</Button> : null}
    </Box>
  );
}
