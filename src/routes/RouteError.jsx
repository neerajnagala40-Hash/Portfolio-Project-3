import { Link, useRouteError } from 'react-router-dom';
import { Page, PageTitle } from '../components/ui.js';

// Shown if a page throws while rendering, or a lazy chunk fails to download
// (e.g. after a new deploy replaced old file names). A reload fetches the new files.
export function RouteError() {
  const error = useRouteError();
  if (import.meta.env.DEV) {
    console.error(error);
  }
  return (
    <Page id="main">
      <PageTitle>Something went wrong</PageTitle>
      <p>This page could not be shown. Reloading usually fixes it.</p>
      <p>
        <button type="button" onClick={function reload() { window.location.reload(); }}>Reload</button>{' '}
        <Link to="/">Go to Discover</Link>
      </p>
    </Page>
  );
}
