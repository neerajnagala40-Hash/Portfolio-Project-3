import { useEffect } from 'react';

// Each route sets the tab title. Why: screen readers and browser history show it.
export function useDocumentTitle(title) {
  useEffect(function setTitle() {
    document.title = title ? `${title} · MealMap` : 'MealMap: Recipe & Meal Planner';
  }, [title]);
}
