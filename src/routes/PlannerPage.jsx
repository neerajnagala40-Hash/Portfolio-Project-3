import { startTransition, useOptimistic, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import classNames from 'classnames';
import { Page, PageTitle, Lead, Card } from '../components/ui.js';
import { useDocumentTitle } from '../components/useDocumentTitle.js';
import { WeekNav } from '../features/planner/WeekNav.jsx';
import { RecipePicker } from '../features/planner/RecipePicker.jsx';
import { resolvePlanEntry, selectWeek, selectWeekKey, selectWeekLoaded, setSlot } from '../features/planner/plannerSlice.js';
import { MEALS, weekDays, slotKey, formatShortDate, toDateKey } from '../lib/dates.js';
import { sizedThumb } from '../lib/images.js';

function t(name) { return function readToken(p) { return p.theme[name]; }; }

const Days = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
`;

const Day = styled(Card).attrs({ as: 'li' })`
  padding: 0.85rem;
  h2 { font-size: 1.05rem; margin: 0 0 0.5rem; display: flex; justify-content: space-between; }
  h2 small { color: ${t('textMuted')}; font-weight: 500; }
  &.is-today { border: 2px solid ${t('primary')}; }
  &.is-today h2::after { content: 'Today'; font-size: 0.8rem; color: ${t('primary')}; align-self: center; }
  dl { margin: 0; display: grid; gap: 0.5rem; }
  dt { font-size: 0.85rem; font-weight: 700; color: ${t('textMuted')}; text-transform: uppercase; letter-spacing: 0.03em; }
  dd { margin: 0; }
`;

const Slot = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 3.25rem; /* filled and empty slots are the same height: no jumps */
  &.is-pending { opacity: 0.6; }
  img, .noimg { width: 3rem; height: 3rem; border-radius: 0.35rem; object-fit: cover; flex: none; background: ${t('surfaceAlt')}; }
  a { flex: 1; color: ${t('text')}; font-weight: 600; }
  .saving { font-size: 0.85rem; color: ${t('textMuted')}; }
`;

const SmallButton = styled.button`
  min-height: 2.75rem;
  min-width: 2.75rem;
  padding: 0 0.6rem;
  border-radius: 0.5rem;
  border: 1px solid ${t('border')};
  background: ${t('surface')};
  cursor: pointer;
  &.add { width: 100%; border-style: dashed; color: ${t('textMuted')}; text-align: left; }
  &:hover { background: ${t('surfaceAlt')}; }
`;

// --- Prop drilling, on purpose (2–3 levels) ------------------------------------
// PlannerPage → DayCard → MealSlot. The slot handlers live in PlannerPage (state is
// "lifted up" there, because the picker and every slot need it) and are passed down
// as props. For two or three levels this is clearer than a Context or a Redux
// action; Redux is used where many distant components share data (favourites, plans).

function MealSlot({ day, meal, entry, onAdd, onRemove }) {
  const label = `${day.label} ${meal.label.toLowerCase()}`;
  if (!entry) {
    return (
      <Slot>
        <SmallButton type="button" className="add" onClick={function add() { onAdd(day, meal); }}>
          + Add<span className="visually-hidden"> a recipe for {label}</span>
        </SmallButton>
      </Slot>
    );
  }
  return (
    <Slot className={classNames({ 'is-pending': entry.pending })}>
      {entry.thumb ? <img src={sizedThumb(entry, 'small')} alt="" width="48" height="48" loading="lazy" /> : <span className="noimg" aria-hidden="true" />}
      <Link to={`/recipes/${entry.id}`}>{entry.name}</Link>
      {entry.pending ? <span className="saving">Saving…</span> : (
        <SmallButton type="button" onClick={function remove() { onRemove(day, meal); }} aria-label={`Remove ${entry.name} from ${label}`} title="Remove">✕</SmallButton>
      )}
    </Slot>
  );
}

function DayCard({ day, isToday, slots, onAdd, onRemove }) {
  return (
    <Day className={classNames({ 'is-today': isToday })} aria-current={isToday ? 'date' : undefined}>
      <h2>{day.label} <small>{formatShortDate(day.date)}</small></h2>
      <dl>
        {MEALS.map(function renderMeal(meal) {
          return (
            <div key={meal.key}>
              <dt>{meal.label}</dt>
              <dd>
                <MealSlot day={day} meal={meal} entry={slots[slotKey(day.key, meal.key)]} onAdd={onAdd} onRemove={onRemove} />
              </dd>
            </div>
          );
        })}
      </dl>
    </Day>
  );
}

// useOptimistic's update function: how a pending change alters the slots.
function applySlotChange(slots, change) {
  const next = { ...slots };
  if (change.entry) next[change.slotKey] = change.entry;
  else delete next[change.slotKey];
  return next;
}

export function PlannerPage() {
  useDocumentTitle('Weekly planner');
  const dispatch = useDispatch();
  const weekKey = useSelector(selectWeekKey);
  const week = useSelector(function pickWeek(s) { return selectWeek(s, weekKey); });
  const loaded = useSelector(function pickLoaded(s) { return selectWeekLoaded(s, weekKey); });
  const [picker, setPicker] = useState(null); // { day, meal } while the picker is open

  // useOptimistic (React 19): while a change is being saved, show it straight away.
  // When the transition ends, React drops the optimistic copy and shows the real
  // state from Firestore; if the save failed, the slot simply goes back (and the sync
  // banner explains why). The visible delay it hides: fetching the full recipe
  // (for its ingredients) and the round trip to Firestore.
  const [slots, addOptimistic] = useOptimistic(week.slots, applySlotChange);
  const today = toDateKey(new Date());

  function changeSlot(key, optimisticEntry, getEntry) {
    // startTransition marks this async work as an Action, which useOptimistic needs.
    startTransition(async function saveSlot() {
      addOptimistic({ slotKey: key, entry: optimisticEntry });
      const entryResult = getEntry ? await dispatch(resolvePlanEntry(getEntry)) : null;
      if (getEntry && !resolvePlanEntry.fulfilled.match(entryResult)) return;
      await dispatch(setSlot({ weekKey: weekKey, slotKey: key, entry: entryResult ? entryResult.payload : null }));
    });
  }

  function handleAdd(day, meal) {
    setPicker({ day: day, meal: meal });
  }

  function handleRemove(day, meal) {
    changeSlot(slotKey(day.key, meal.key), null, null);
  }

  function handlePick(recipe) {
    const key = slotKey(picker.day.key, picker.meal.key);
    changeSlot(key, { id: recipe.id, name: recipe.name, thumb: recipe.thumb, ingredients: [], pending: true }, recipe.id);
  }

  const filled = Object.keys(slots).length;

  return (
    <Page id="main">
      <PageTitle>Weekly planner</PageTitle>
      <Lead>
        {loaded ? `${filled} of 21 meals planned.` : 'Loading your plan…'}{' '}
        {filled > 0 ? <Link to="/shopping">See the shopping list</Link> : null}
      </Lead>
      <WeekNav />
      <Days>
        {weekDays(weekKey).map(function renderDay(day) {
          return (
            <DayCard key={day.key} day={day} isToday={day.date === today} slots={slots} onAdd={handleAdd} onRemove={handleRemove} />
          );
        })}
      </Days>
      {picker ? (
        <RecipePicker
          slotLabel={`${picker.day.label} ${picker.meal.label.toLowerCase()}`}
          onPick={handlePick}
          onClose={function closePicker() { setPicker(null); }}
        />
      ) : null}
    </Page>
  );
}
