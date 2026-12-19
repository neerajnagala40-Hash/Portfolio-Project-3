import styled from 'styled-components';
import { layout } from '../theme/tokens.js';

// Shared styled building blocks. Why one file: the same button and page shell are
// used on every route, so a colour or spacing change happens in one place.

function t(name) {
  return function readToken(props) { return props.theme[name]; };
}

export const Page = styled.main`
  max-width: ${layout.maxWidth};
  margin: 0 auto;
  padding: 1.25rem 1rem 3rem;
  /* Why min-height: the footer stays put while lazy pages load (no layout shift). */
  min-height: 70vh;
`;

export const PageTitle = styled.h1`
  font-size: clamp(1.6rem, 4vw, 2.2rem);
  margin: 0.5rem 0 1rem;
`;

export const Lead = styled.p`
  color: ${t('textMuted')};
  margin: -0.5rem 0 1.25rem;
`;

export const Button = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  min-height: 2.75rem; /* 44px touch target */
  padding: 0.5rem 1rem;
  border-radius: ${layout.radius};
  border: 2px solid ${t('primary')};
  background: ${function bg(p) { return p.$variant === 'ghost' ? 'transparent' : p.theme.primary; }};
  color: ${function fg(p) { return p.$variant === 'ghost' ? p.theme.primary : p.theme.onPrimary; }};
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;

  &:hover:not(:disabled) {
    background: ${function hoverBg(p) { return p.$variant === 'ghost' ? p.theme.surfaceAlt : p.theme.primaryHover; }};
  }
  &:disabled { opacity: 0.6; cursor: not-allowed; }
`;

export const DangerButton = styled(Button)`
  border-color: ${t('danger')};
  background: transparent;
  color: ${t('danger')};
  &:hover:not(:disabled) { background: ${t('surfaceAlt')}; }
`;

export const Card = styled.div`
  background: ${t('surface')};
  border: 1px solid ${t('divider')};
  border-radius: ${layout.radius};
  box-shadow: ${t('shadow')};
`;

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;

  label { font-weight: 600; }

  input, select, textarea {
    min-height: 2.75rem;
    padding: 0.5rem 0.65rem;
    border: 1px solid ${t('border')};
    border-radius: ${layout.radius};
    background: ${t('surface')};
  }
  textarea { min-height: 8rem; resize: vertical; }
`;

export const ErrorText = styled.p`
  color: ${t('danger')};
  margin: 0;
  font-size: 0.9rem;
`;

export const Muted = styled.p`
  color: ${t('textMuted')};
`;
