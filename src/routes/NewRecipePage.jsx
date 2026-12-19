import { Page, PageTitle } from '../components/ui.js';
import { useDocumentTitle } from '../components/useDocumentTitle.js';

// Phase 1 placeholder page.
export function NewRecipePage() {
  useDocumentTitle('NewRecipe');
  return (
    <Page id="main">
      <PageTitle>NewRecipe</PageTitle>
    </Page>
  );
}
