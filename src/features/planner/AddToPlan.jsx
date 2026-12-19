import { useId, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { Button, Field, Card } from '../../components/ui.js';
import { DAYS, MEALS, weekDays, slotKey, formatShortDate, formatWeekRange, mondayKey } from '../../lib/dates.js';
import { toPlanEntry } from '../../lib/recipeShape.js';
import { selectWeek, selectWeekKey, setSlot } from './plannerSlice.js';

const Box = styled(Card)`
  padding: 1rem;
  h2 { font-size: 1.1rem; margin: 0 0 0.25rem; }
  form { display: grid; gap: 0.75rem; grid-template-columns: 1fr 1fr; align-items: end; }
  form > button { grid-column: 1 / -1; }
  .note { margin: 0.5rem 0 0; min-height: 1.5rem; }
`;

function defaultDay(weekKey) {
  // Pre-select today when looking at this week; otherwise Monday.
  const today = new Date();
  if (mondayKey(today) !== weekKey) return 'mon';
  return DAYS[(today.getDay() + 6) % 7].key;
}

// Adds the open recipe to a day and meal of the planner's current week.
export function AddToPlan({ recipe }) {
  const dispatch = useDispatch();
  const weekKey = useSelector(selectWeekKey);
  const week = useSelector(function pickWeek(s) { return selectWeek(s, weekKey); });
  const [day, setDay] = useState(function initDay() { return defaultDay(weekKey); });
  const [meal, setMeal] = useState('dinner');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const id = useId();

  const current = week.slots[slotKey(day, meal)];
  const dayInfo = weekDays(weekKey).find(function same(d) { return d.key === day; });

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setNote('');
    const result = await dispatch(setSlot({ weekKey: weekKey, slotKey: slotKey(day, meal), entry: toPlanEntry(recipe) }));
    setSaving(false);
    const mealLabel = MEALS.find(function same(m) { return m.key === meal; }).label.toLowerCase();
    setNote(setSlot.fulfilled.match(result)
      ? `Added to ${dayInfo.label} ${mealLabel}.`
      : 'Could not add it. Please try again.');
  }

  return (
    <Box as="section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>Add to plan</h2>
      <p>Week of {formatWeekRange(weekKey)} · <Link to="/planner">open planner</Link></p>
      <form onSubmit={handleSubmit}>
        <Field>
          <label htmlFor={`${id}-day`}>Day</label>
          <select id={`${id}-day`} value={day} onChange={function pick(e) { setDay(e.target.value); }}>
            {weekDays(weekKey).map(function renderDay(d) {
              return <option key={d.key} value={d.key}>{d.label} {formatShortDate(d.date)}</option>;
            })}
          </select>
        </Field>
        <Field>
          <label htmlFor={`${id}-meal`}>Meal</label>
          <select id={`${id}-meal`} value={meal} onChange={function pick(e) { setMeal(e.target.value); }}>
            {MEALS.map(function renderMeal(m) {
              return <option key={m.key} value={m.key}>{m.label}</option>;
            })}
          </select>
        </Field>
        <Button type="submit" disabled={saving}>
          {saving ? 'Adding…' : current && current.id !== recipe.id ? `Replace ${current.name}` : 'Add to plan'}
        </Button>
      </form>
      <p className="note" role="status">{note}</p>
    </Box>
  );
}
