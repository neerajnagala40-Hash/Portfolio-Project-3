import { Link } from 'react-router-dom';
import { Page, PageTitle, Lead } from '../components/ui.js';
import { useDocumentTitle } from '../components/useDocumentTitle.js';

export function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <Page id="main">
      <PageTitle>Page not found</PageTitle>
      <Lead>There is nothing at this address.</Lead>
      <Link to="/">Back to Discover</Link>
    </Page>
  );
}
