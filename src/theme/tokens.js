// Colour tokens for both themes. Plain JS (no JSX) so tests/contrast.test.js can
// check every text colour against every background it sits on (WCAG AA), in both
// themes. Why: Projects 1–2 found contrast bugs only by hand; here a test catches them.

export const light = {
  mode: 'light',
  bg: '#fbfaf7',
  surface: '#ffffff',
  surfaceAlt: '#f1efe9',
  text: '#1d1b18',
  textMuted: '#57534e',
  primary: '#a63c06',
  primaryHover: '#8a3105',
  onPrimary: '#ffffff',
  border: '#8a847b',
  divider: '#e2ded6',
  focus: '#1d4ed8',
  danger: '#b91c1c',
  success: '#166534',
  warningBg: '#fef3c7',
  warningText: '#713f12',
  shadow: '0 1px 3px rgba(0, 0, 0, 0.12)'
};

export const dark = {
  mode: 'dark',
  bg: '#141311',
  surface: '#1f1d1a',
  surfaceAlt: '#2a2723',
  text: '#f3f1ec',
  textMuted: '#b8b2a7',
  primary: '#f59e5b',
  primaryHover: '#f8b583',
  onPrimary: '#1d1b18',
  border: '#7a7368',
  divider: '#38342e',
  focus: '#93c5fd',
  danger: '#fca5a5',
  success: '#86efac',
  warningBg: '#3b2f0b',
  warningText: '#fde68a',
  shadow: '0 1px 3px rgba(0, 0, 0, 0.6)'
};

export const themes = { light: light, dark: dark };

// Shared, theme-independent values.
export const layout = {
  maxWidth: '72rem',
  radius: '0.5rem',
  breakpoints: { tablet: '48rem', desktop: '64rem' }
};
