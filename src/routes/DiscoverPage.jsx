import { Page, PageTitle } from '../components/ui.js';
import { useDocumentTitle } from '../components/useDocumentTitle.js';

// Phase 1 placeholder page.
export function DiscoverPage() {
  useDocumentTitle('Discover');
  return (
    <Page id="main">
      <PageTitle>Discover</PageTitle>
    </Page>
  );
}
