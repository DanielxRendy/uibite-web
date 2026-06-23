import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AppPublic } from "@/pages/Home/useController";
import { MAX_COMPARE_APPS } from "@/constant/app";

interface CompareState {
  compareApps: AppPublic[];
  showCompare: boolean;
  showCompareMaxModal: boolean;
}

const initialState: CompareState = {
  compareApps: [],
  showCompare: false,
  showCompareMaxModal: false,
};

const compareSlice = createSlice({
  name: "compare",
  initialState,
  reducers: {
    // Used on login to restore compare list from API
    setCompareApps: (state, action: PayloadAction<AppPublic[]>) => {
      state.compareApps = action.payload;
    },
    addToCompare: (
      state,
      action: PayloadAction<{ app: AppPublic; maxCompare?: number }>
    ) => {
      const { app, maxCompare = MAX_COMPARE_APPS } = action.payload;
      const exists = state.compareApps.some((a) => a.id === app.id);
      if (!exists && state.compareApps.length < maxCompare) {
        state.compareApps.push(app);
      }
    },
    removeFromCompare: (state, action: PayloadAction<string>) => {
      state.compareApps = state.compareApps.filter((app) => app.id !== action.payload);
    },
    clearCompare: (state) => {
      state.compareApps = [];
    },
    setShowCompare: (state, action: PayloadAction<boolean>) => {
      state.showCompare = action.payload;
    },
    setShowCompareMaxModal: (state, action: PayloadAction<boolean>) => {
      state.showCompareMaxModal = action.payload;
    },
  },
});

export const {
  setCompareApps,
  addToCompare,
  removeFromCompare,
  clearCompare,
  setShowCompare,
  setShowCompareMaxModal,
} = compareSlice.actions;
export default compareSlice.reducer;
