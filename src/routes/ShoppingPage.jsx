import { useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import classNames from 'classnames';
import { Page, PageTitle, Lead, Card, Button } from '../components/ui.js';
import { StatusMessage } from '../components/StatusMessage.jsx';
import { useDocumentTitle } from '../components/useDocumentTitle.js';
import { WeekNav } from '../features/planner/WeekNav.jsx';
import { selectWeek, selectWeekKey, selectWeekLoaded, setChecked } from '../features/planner/plannerSlice.js';
import { buildShoppingList } from '../lib/shopping.js';

function t(name) { return function readToken(p) { return p.theme[name]; }; }

const List = styled(Card).attrs({ as: 'ul' })`
  list-style: none;
  margin: 0;
  padding: 0.25rem 0;
`;

const Item = styled.li`
  border-bottom: 1px solid ${t('divider')};
  &:last-child { border-bottom: none; }

  label {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 0.7rem 1rem;
    cursor: pointer;
    min-height: 3rem;
  }
  input { width: 1.35rem; height: 1.35rem; margin-top: 0.15rem; accent-color: ${t('primary')}; flex: none; }
  .name { font-weight: 600; }
  .qty { color: ${t('text')}; }
  .for { display: block; font-size: 0.85rem; color: ${t('textMuted')}; }
  /* Ticked: struck through but still readable (muted colour passes AA). */
  &.is-checked .name, &.is-checked .qty { text-decoration: line-through; color: ${t('textMuted')}; }
`;

const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  p { margin: 0; }
`;

export function ShoppingPage() {
  useDocumentTitle('Shopping list');
  const dispatch = useDispatch();
  const weekKey = useSelector(selectWeekKey);
  const week = useSelector(function pickWeek(s) { return selectWeek(s, weekKey); });
  const loaded = useSelector(function pickLoaded(s) { return selectWeekLoaded(s, weekKey); });

  // useMemo: merging and sorting run only when the plan or the ticks change, not on
  // every render.
  const items = useMemo(function build() {
    return buildShoppingList(week.slots, week.checked);
  }, [week.slots, week.checked]);

  const tickedCount = items.filter(function isTicked(i) { return i.checked; }).length;

  const toggle = useCallback(function toggle(item) {
    dispatch(setChecked({ weekKey: weekKey, itemKey: item.key, checked: !item.checked }));
  }, [dispatch, weekKey]);

  function untickAll() {
    items.forEach(function untick(item) {
      if (item.checked) dispatch(setChecked({ weekKey: weekKey, itemKey: item.key, checked: false }));
    });
  }

  let content;
  if (!loaded) {
    content = <StatusMessage kind="loading">Loading your list…</StatusMessage>;
  } else if (items.length === 0) {
    content = (
      <StatusMessage kind="empty" title="Nothing to buy yet">
        Plan some meals for this week and their ingredients appear here. <Link to="/planner">Open the planner</Link>
      </StatusMessage>
    );
  } else {
    content = (
      <>
        <Toolbar>
          <p aria-live="polite">{tickedCount} of {items.length} items ticked</p>
          {tickedCount > 0 ? <Button type="button" $variant="ghost" onClick={untickAll}>Untick all</Button> : null}
        </Toolbar>
        <List>
          {items.map(function renderItem(item) {
            const id = `item-${item.key.replace(/[^a-z0-9]+/g, '-')}`;
            return (
              <Item key={item.key} className={classNames({ 'is-checked': item.checked })}>
                <label htmlFor={id}>
                  <input id={id} type="checkbox" checked={item.checked} onChange={function onTick() { toggle(item); }} />
                  <span>
                    <span className="name">{item.name}</span>
                    {item.quantity ? <span className="qty"> · {item.quantity}</span> : null}
                    <span className="for">for {item.recipes.join(', ')}</span>
                  </span>
                </label>
              </Item>
            );
          })}
        </List>
      </>
    );
  }

  return (
    <Page id="main">
      <PageTitle>Shopping list</PageTitle>
      <Lead>Made from this week's plan. Duplicate ingredients are merged; ticks sync to your other tabs.</Lead>
      <WeekNav />
      {content}
    </Page>
  );
}
