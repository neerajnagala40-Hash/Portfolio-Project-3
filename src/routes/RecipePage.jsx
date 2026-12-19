import { Page, PageTitle } from '../components/ui.js';
import { useDocumentTitle } from '../components/useDocumentTitle.js';

// Phase 1 placeholder page.
export function RecipePage() {
  useDocumentTitle('Recipe');
  return (
    <Page id="main">
      <PageTitle>Recipe</PageTitle>
    </Page>
  );
}
