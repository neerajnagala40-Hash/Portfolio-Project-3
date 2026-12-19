import { Page, PageTitle } from '../components/ui.js';
import { useDocumentTitle } from '../components/useDocumentTitle.js';

// Phase 1 placeholder page.
export function PlannerPage() {
  useDocumentTitle('Planner');
  return (
    <Page id="main">
      <PageTitle>Planner</PageTitle>
    </Page>
  );
}
