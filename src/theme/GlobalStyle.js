import { createGlobalStyle } from 'styled-components';

// One global focus rule using a theme token (lesson from Projects 1–2).
export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }

  html { -webkit-text-size-adjust: 100%; }

  body {
    margin: 0;
    font-family: system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    line-height: 1.5;
    background: ${function bg(p) { return p.theme.bg; }};
    color: ${function text(p) { return p.theme.text; }};
  }

  img { max-width: 100%; display: block; }

  h1, h2, h3 { line-height: 1.2; }

  a { color: ${function link(p) { return p.theme.primary; }}; }

  button, input, select, textarea { font: inherit; color: inherit; }

  :focus { outline: none; }
  :focus-visible {
    outline: 3px solid ${function focus(p) { return p.theme.focus; }};
    outline-offset: 2px;
  }

  .visually-hidden {
    position: absolute !important;
    width: 1px; height: 1px;
    padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0, 0, 0, 0);
    white-space: nowrap; border: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
`;
