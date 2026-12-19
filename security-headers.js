// One source of truth for the security headers. `vite preview` sends them locally
// (vite.config.js), and render.yaml repeats the same values for the live site, so
// the production build is always tested under the real Content Security Policy.
// Why each CSP source:
//  - style-src 'unsafe-inline': styled-components injects <style> tags at runtime.
//  - img-src https:: TheMealDB photos, plus any https photo address in a custom recipe.
//  - connect-src: TheMealDB API; Firebase Auth + Firestore live on *.googleapis.com.
//  - frame-src *.firebaseapp.com: Firebase Auth's helper iframe (only if ever needed).
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "connect-src 'self' https://www.themealdb.com https://*.googleapis.com",
  "frame-src https://*.firebaseapp.com",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'"
].join('; ');

export const SECURITY_HEADERS = {
  'Content-Security-Policy': CONTENT_SECURITY_POLICY,
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY'
};
