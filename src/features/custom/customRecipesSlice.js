import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const saveCustomRecipe = createAsyncThunk(
  'customRecipes/save',
  async function runSave(recipe, { extra }) {
    const cloud = await extra.getCloud();
    await cloud.saveCustomRecipe(recipe);
    return recipe;
  }
);

export const deleteCustomRecipe = createAsyncThunk(
  'customRecipes/delete',
  async function runDelete(id, { extra }) {
    const cloud = await extra.getCloud();
    await cloud.deleteCustomRecipe(id);
    return id;
  }
);

const customRecipesSlice = createSlice({
  name: 'customRecipes',
  initialState: { items: [], status: 'idle' },
  reducers: {
    customRecipesReceived: function customRecipesReceived(state, action) {
      state.items = action.payload;
      state.status = 'ready';
    }
  }
});

export const { customRecipesReceived } = customRecipesSlice.actions;
export const customRecipesReducer = customRecipesSlice.reducer;

export function selectCustomRecipes(state) { return state.customRecipes.items; }
export function selectCustomRecipesStatus(state) { return state.customRecipes.status; }
export function selectCustomRecipe(state, id) {
  return state.customRecipes.items.find(function sameId(r) { return r.id === id; }) || null;
}
