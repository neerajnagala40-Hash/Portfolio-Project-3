import { useDispatch, useSelector } from 'react-redux';
import styled from 'styled-components';
import { Button } from '../../components/ui.js';
import { addWeeks, formatWeekRange, mondayKey } from '../../lib/dates.js';
import { selectWeekKey, weekChanged } from './plannerSlice.js';

const Nav = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.75rem;
  margin-bottom: 1.25rem;
  h2 { margin: 0 auto 0 0; font-size: 1.15rem; min-width: 12rem; }
`;

// Shared by the Planner and the Shopping list: both show the same week.
export function WeekNav() {
  const dispatch = useDispatch();
  const weekKey = useSelector(selectWeekKey);
  const thisWeek = mondayKey(new Date());

  function go(weeks) {
    dispatch(weekChanged(addWeeks(weekKey, weeks)));
  }

  return (
    <Nav>
      <h2 aria-live="polite">Week of {formatWeekRange(weekKey)}</h2>
      <Button type="button" $variant="ghost" onClick={function prev() { go(-1); }}>← Previous<span className="visually-hidden"> week</span></Button>
      <Button type="button" $variant="ghost" onClick={function today() { dispatch(weekChanged(thisWeek)); }} disabled={weekKey === thisWeek}>This week</Button>
      <Button type="button" $variant="ghost" onClick={function next() { go(1); }}>Next<span className="visually-hidden"> week</span> →</Button>
    </Nav>
  );
}
