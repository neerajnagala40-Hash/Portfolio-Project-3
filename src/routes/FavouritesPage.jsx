import { Page, PageTitle } from '../components/ui.js';
import { useDocumentTitle } from '../components/useDocumentTitle.js';

// Phase 1 placeholder page.
export function FavouritesPage() {
  useDocumentTitle('Favourites');
  return (
    <Page id="main">
      <PageTitle>Favourites</PageTitle>
    </Page>
  );
}
