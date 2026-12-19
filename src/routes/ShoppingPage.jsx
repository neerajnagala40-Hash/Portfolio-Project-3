import { Page, PageTitle } from '../components/ui.js';
import { useDocumentTitle } from '../components/useDocumentTitle.js';

// Phase 1 placeholder page.
export function ShoppingPage() {
  useDocumentTitle('Shopping');
  return (
    <Page id="main">
      <PageTitle>Shopping</PageTitle>
    </Page>
  );
}
