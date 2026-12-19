import { LIMITS } from '../../lib/validation.js';

// useReducer for the form's ingredient rows. Why a reducer instead of several
// useState calls: adding, removing, editing and resetting rows are related changes
// to one list; a reducer keeps them in one pure, testable function.

export function initRows() {
  return { rows: [{ id: 1, name: '', measure: '' }], nextId: 2 };
}

export function ingredientRowsReducer(state, action) {
  switch (action.type) {
    case 'added': {
      if (state.rows.length >= LIMITS.ingredientsMax) return state;
      return { rows: [...state.rows, { id: state.nextId, name: '', measure: '' }], nextId: state.nextId + 1 };
    }
    case 'removed': {
      const rows = state.rows.filter(function keep(row) { return row.id !== action.id; });
      // Always keep one (empty) row so the form never has zero inputs.
      return rows.length > 0 ? { ...state, rows: rows } : { rows: [{ id: state.nextId, name: '', measure: '' }], nextId: state.nextId + 1 };
    }
    case 'changed': {
      return {
        ...state,
        rows: state.rows.map(function update(row) {
          return row.id === action.id ? { ...row, [action.field]: action.value } : row;
        })
      };
    }
    case 'reset':
      return initRows();
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}
