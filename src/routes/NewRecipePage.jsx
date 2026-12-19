import { useActionState, useEffect, useReducer, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Page, PageTitle, Lead, Field, Button, Card, ErrorText } from '../components/ui.js';
import { useDocumentTitle } from '../components/useDocumentTitle.js';
import { validateRecipe, buildCustomRecipe, makeCustomId, LIMITS } from '../lib/validation.js';
import { ingredientRowsReducer, initRows } from '../features/custom/ingredientRowsReducer.js';
import { saveCustomRecipe } from '../features/custom/customRecipesSlice.js';

function t(name) { return function readToken(p) { return p.theme[name]; }; }

const Form = styled(Card).attrs({ as: 'form' })`
  padding: 1.25rem;
  display: grid;
  gap: 1rem;
  max-width: 44rem;
  .two { display: grid; gap: 1rem; grid-template-columns: 1fr; }
  @media (min-width: 48rem) { .two { grid-template-columns: 1fr 1fr; } }
  [aria-invalid='true'] { border-color: ${t('danger')}; border-width: 2px; }
  .hint { font-size: 0.85rem; color: ${t('textMuted')}; margin: 0; }
`;

const Rows = styled.fieldset`
  border: 1px solid ${t('divider')};
  border-radius: 0.5rem;
  padding: 0.75rem;
  margin: 0;
  legend { font-weight: 600; padding: 0 0.25rem; }
  ol { list-style: none; margin: 0 0 0.75rem; padding: 0; display: grid; gap: 0.5rem; }
  li { display: grid; grid-template-columns: 1fr 7rem auto; gap: 0.5rem; align-items: end; }
  input { min-height: 2.75rem; padding: 0.5rem 0.65rem; border: 1px solid ${t('border')}; border-radius: 0.5rem; background: ${t('surface')}; width: 100%; }
  label { font-size: 0.85rem; }
  .remove { min-height: 2.75rem; min-width: 2.75rem; border-radius: 0.5rem; border: 1px solid ${t('border')}; background: ${t('surface')}; cursor: pointer; }
`;

const FormMessage = styled.p`
  margin: 0;
  min-height: 1.5rem;
  color: ${t('danger')};
  font-weight: 600;
`;

const EMPTY_VALUES = { name: '', category: '', area: '', instructions: '', thumb: '', youtube: '' };
const INITIAL_STATE = { errors: {}, values: EMPTY_VALUES, message: '' };

// useFormStatus reads the pending state of the <form> it sits in, so the button
// knows a save is running without any props. It must be a child of the form.
function SubmitButton() {
  const { pending } = useFormStatus();
  return <Button type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save recipe'}</Button>;
}

function readValues(formData) {
  const names = formData.getAll('ingredientName');
  const measures = formData.getAll('ingredientMeasure');
  return {
    name: String(formData.get('name') || ''),
    category: String(formData.get('category') || ''),
    area: String(formData.get('area') || ''),
    instructions: String(formData.get('instructions') || ''),
    thumb: String(formData.get('thumb') || ''),
    youtube: String(formData.get('youtube') || ''),
    ingredients: names.map(function pair(name, i) { return { name: String(name), measure: String(measures[i] || '') }; })
  };
}

export function NewRecipePage() {
  useDocumentTitle('New recipe');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const formRef = useRef(null);
  // useReducer: the ingredient rows (add / edit / remove / reset).
  const [rowState, dispatchRows] = useReducer(ingredientRowsReducer, undefined, initRows);

  // useActionState (React 19): the form's action receives the previous state and the
  // FormData, and whatever it returns becomes the new state (errors, message). The
  // form submits without an onSubmit handler or preventDefault.
  async function saveAction(previousState, formData) {
    const values = readValues(formData);
    const { valid, errors } = validateRecipe(values);
    if (!valid) {
      // `values` are returned so the fields refill: React resets a form after its
      // action finishes, and the inputs' defaultValue comes from this state.
      return { errors: errors, values: values, message: 'Please fix the highlighted fields.' };
    }
    const recipe = buildCustomRecipe(values, makeCustomId(Date.now(), Math.random()));
    const result = await dispatch(saveCustomRecipe(recipe));
    if (saveCustomRecipe.rejected.match(result)) {
      return { errors: {}, values: values, message: 'The recipe could not be saved. Check your connection and try again.' };
    }
    dispatchRows({ type: 'reset' });
    navigate(`/recipes/${recipe.id}`);
    return INITIAL_STATE;
  }

  const [state, formAction] = useActionState(saveAction, INITIAL_STATE);
  const { errors, values } = state;

  useEffect(function focusFirstError() {
    // Accessibility: after a failed submit, move focus to the first invalid field.
    const first = formRef.current && formRef.current.querySelector('[aria-invalid="true"]');
    if (first) first.focus();
  }, [errors]);

  function describedBy(field) {
    return errors[field] ? `${field}-error` : undefined;
  }

  return (
    <Page id="main">
      <PageTitle>Create your own recipe</PageTitle>
      <Lead>Saved to your account; you can add it to the planner like any other recipe.</Lead>
      <Form ref={formRef} action={formAction} noValidate>
        <Field>
          <label htmlFor="name">Recipe name</label>
          <input id="name" name="name" defaultValue={values.name} maxLength={LIMITS.nameMax} aria-invalid={Boolean(errors.name)} aria-describedby={describedBy('name')} required />
          {errors.name ? <ErrorText id="name-error">{errors.name}</ErrorText> : null}
        </Field>
        <div className="two">
          <Field>
            <label htmlFor="category">Category <span className="hint">(optional)</span></label>
            <input id="category" name="category" defaultValue={values.category} maxLength={LIMITS.textMax} placeholder="e.g. Soup" aria-invalid={Boolean(errors.category)} aria-describedby={describedBy('category')} />
            {errors.category ? <ErrorText id="category-error">{errors.category}</ErrorText> : null}
          </Field>
          <Field>
            <label htmlFor="area">Cuisine <span className="hint">(optional)</span></label>
            <input id="area" name="area" defaultValue={values.area} maxLength={LIMITS.textMax} placeholder="e.g. Indian" aria-invalid={Boolean(errors.area)} aria-describedby={describedBy('area')} />
            {errors.area ? <ErrorText id="area-error">{errors.area}</ErrorText> : null}
          </Field>
        </div>

        <Rows aria-describedby={errors.ingredients ? 'ingredients-error' : undefined}>
          <legend>Ingredients</legend>
          <ol>
            {rowState.rows.map(function renderRow(row, index) {
              return (
                <li key={row.id}>
                  <div>
                    <label htmlFor={`ing-name-${row.id}`}>Ingredient {index + 1}</label>
                    <input
                      id={`ing-name-${row.id}`}
                      name="ingredientName"
                      value={row.name}
                      maxLength={LIMITS.ingredientNameMax}
                      aria-invalid={Boolean(errors.ingredients) && index === 0}
                      onChange={function edit(e) { dispatchRows({ type: 'changed', id: row.id, field: 'name', value: e.target.value }); }}
                    />
                  </div>
                  <div>
                    <label htmlFor={`ing-measure-${row.id}`}>Amount</label>
                    <input
                      id={`ing-measure-${row.id}`}
                      name="ingredientMeasure"
                      value={row.measure}
                      maxLength={LIMITS.measureMax}
                      placeholder="200g"
                      onChange={function edit(e) { dispatchRows({ type: 'changed', id: row.id, field: 'measure', value: e.target.value }); }}
                    />
                  </div>
                  <button type="button" className="remove" onClick={function remove() { dispatchRows({ type: 'removed', id: row.id }); }} aria-label={`Remove ingredient ${index + 1}`}>✕</button>
                </li>
              );
            })}
          </ol>
          <Button type="button" $variant="ghost" onClick={function add() { dispatchRows({ type: 'added' }); }} disabled={rowState.rows.length >= LIMITS.ingredientsMax}>
            + Add ingredient
          </Button>
          {errors.ingredients ? <ErrorText id="ingredients-error" style={{ marginTop: '0.5rem' }}>{errors.ingredients}</ErrorText> : null}
        </Rows>

        <Field>
          <label htmlFor="instructions">Method</label>
          <p className="hint" id="instructions-hint">One step per line.</p>
          <textarea id="instructions" name="instructions" defaultValue={values.instructions} maxLength={LIMITS.instructionsMax} aria-invalid={Boolean(errors.instructions)} aria-describedby={errors.instructions ? 'instructions-hint instructions-error' : 'instructions-hint'} />
          {errors.instructions ? <ErrorText id="instructions-error">{errors.instructions}</ErrorText> : null}
        </Field>
        <div className="two">
          <Field>
            <label htmlFor="thumb">Photo address <span className="hint">(optional, https://)</span></label>
            <input id="thumb" name="thumb" type="url" defaultValue={values.thumb} aria-invalid={Boolean(errors.thumb)} aria-describedby={describedBy('thumb')} />
            {errors.thumb ? <ErrorText id="thumb-error">{errors.thumb}</ErrorText> : null}
          </Field>
          <Field>
            <label htmlFor="youtube">YouTube video <span className="hint">(optional)</span></label>
            <input id="youtube" name="youtube" type="url" defaultValue={values.youtube} aria-invalid={Boolean(errors.youtube)} aria-describedby={describedBy('youtube')} />
            {errors.youtube ? <ErrorText id="youtube-error">{errors.youtube}</ErrorText> : null}
          </Field>
        </div>
        <FormMessage role="alert">{state.message}</FormMessage>
        <div><SubmitButton /></div>
      </Form>
    </Page>
  );
}
