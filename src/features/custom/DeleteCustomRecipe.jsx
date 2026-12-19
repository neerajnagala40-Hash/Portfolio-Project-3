import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { DangerButton, Button } from '../../components/ui.js';
import { deleteCustomRecipe } from './customRecipesSlice.js';

// Two-step delete instead of window.confirm(): stays in the page's own styling,
// works with keyboard and screen readers, and can be cancelled.
export function DeleteCustomRecipe({ recipe }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    setBusy(true);
    const result = await dispatch(deleteCustomRecipe(recipe.id));
    if (deleteCustomRecipe.fulfilled.match(result)) {
      navigate('/recipes/new');
    } else {
      setBusy(false);
      setConfirming(false);
    }
  }

  if (!confirming) {
    return <DangerButton type="button" onClick={function ask() { setConfirming(true); }}>Delete recipe</DangerButton>;
  }
  return (
    <span role="group" aria-label="Confirm delete">
      <DangerButton type="button" onClick={handleDelete} disabled={busy} autoFocus>{busy ? 'Deleting…' : `Yes, delete ${recipe.name}`}</DangerButton>{' '}
      <Button type="button" $variant="ghost" onClick={function cancel() { setConfirming(false); }}>Cancel</Button>
    </span>
  );
}
