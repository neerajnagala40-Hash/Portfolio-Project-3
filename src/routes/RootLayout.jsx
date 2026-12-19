import { Suspense } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import styled from 'styled-components';
import classNames from 'classnames';
import { useTheme } from '../context/useTheme.js';
import { PageLoader } from '../components/PageLoader.jsx';
import { layout } from '../theme/tokens.js';
import { SyncBanner } from '../features/sync/SyncBanner.jsx';
import { useCloudSync } from '../features/sync/useCloudSync.js';

function t(name) { return function readToken(p) { return p.theme[name]; }; }

const SkipLink = styled.a`
  position: absolute;
  left: -999px;
  top: 0.5rem;
  background: ${t('surface')};
  padding: 0.5rem 1rem;
  z-index: 10;
  &:focus { left: 0.5rem; }
`;

const Header = styled.header`
  background: ${t('surface')};
  border-bottom: 1px solid ${t('divider')};
`;

const HeaderInner = styled.div`
  max-width: ${layout.maxWidth};
  margin: 0 auto;
  padding: 0.5rem 1rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1rem;
`;

const Brand = styled(Link)`
  font-weight: 800;
  font-size: 1.25rem;
  color: ${t('text')};
  text-decoration: none;
  margin-right: auto;
  span { color: ${t('primary')}; }
`;

const Nav = styled.nav`
  order: 3;
  width: 100%;
  ul { display: flex; flex-wrap: wrap; gap: 0.25rem; list-style: none; margin: 0; padding: 0; }

  a {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
    padding: 0 0.75rem;
    border-radius: ${layout.radius};
    color: ${t('text')};
    text-decoration: none;
    font-weight: 500;
  }
  a:hover { background: ${t('surfaceAlt')}; }
  a.is-active { color: ${t('primary')}; font-weight: 700; box-shadow: inset 0 -3px 0 ${t('primary')}; }

  @media (min-width: ${layout.breakpoints.desktop}) {
    order: 2;
    width: auto;
  }
`;

const ThemeButton = styled.button`
  order: 2;
  min-height: 2.75rem;
  padding: 0 0.85rem;
  border-radius: ${layout.radius};
  border: 1px solid ${t('border')};
  background: ${t('surface')};
  cursor: pointer;
  @media (min-width: ${layout.breakpoints.desktop}) { order: 3; }
`;

// Why min-height 100vh: while a lazy page loads (and before data arrives) the footer
// stays below the first screen, so nothing visible shifts (Lighthouse CLS).
const Content = styled.div`
  min-height: 100vh;
`;

const Footer = styled.footer`
  border-top: 1px solid ${t('divider')};
  color: ${t('textMuted')};
  text-align: center;
  padding: 1.5rem 1rem;
  font-size: 0.9rem;
`;

const LINKS = [
  { to: '/', label: 'Discover', end: true },
  { to: '/favourites', label: 'Favourites' },
  { to: '/planner', label: 'Planner' },
  { to: '/shopping', label: 'Shopping list' },
  { to: '/recipes/new', label: 'New recipe' }
];

// classnames turns { 'is-active': isActive } into a class string.
function navClass({ isActive }) {
  return classNames('nav-link', { 'is-active': isActive });
}

export function RootLayout() {
  const { mode, toggleMode } = useTheme();
  // Starts anonymous sign-in and the live Firestore listeners once for the whole app.
  useCloudSync();

  return (
    <>
      <SkipLink href="#main">Skip to content</SkipLink>
      <Header>
        <HeaderInner>
          <Brand to="/">Meal<span>Map</span></Brand>
          <Nav aria-label="Main">
            <ul>
              {LINKS.map(function renderLink(link) {
                return (
                  <li key={link.to}>
                    <NavLink to={link.to} end={link.end} className={navClass}>{link.label}</NavLink>
                  </li>
                );
              })}
            </ul>
          </Nav>
          <ThemeButton type="button" onClick={toggleMode} aria-pressed={mode === 'dark'}>
            {mode === 'dark' ? '☀︎ Light' : '☾ Dark'}<span className="visually-hidden"> theme</span>
          </ThemeButton>
        </HeaderInner>
      </Header>
      <SyncBanner />
      {/* Why Suspense here: each page is a lazy chunk; only the content area waits. */}
      <Content>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </Content>
      <Footer>
        <p>Recipes from TheMealDB · Favourites and plans sync live across your tabs · Built with React 19</p>
      </Footer>
    </>
  );
}
