import { useCallback } from "react";
import CompareAPI from "@/api/user/compare/api";
import { AppPublic } from "@/pages/Home/useController";
import { getMaxCompareApps } from "@/constant/app";
import { useAppDispatch, useTypedSelector } from "./use-typed-selector";
import { useIsPro } from "./useIsPro";
import { RootState } from "@/provider/store";
import {
  addToCompare,
  removeFromCompare,
  clearCompare,
  setShowCompare,
  setShowCompareMaxModal,
} from "@/provider/slices/compareSlice";

export function useCompareActions() {
  const dispatch = useAppDispatch();
  const compareApps = useTypedSelector((s: RootState) => s.compare.compareApps);
  const isPro = useIsPro();
  const maxCompare = getMaxCompareApps(isPro);

  const handleAddToCompare = useCallback(
    (app: AppPublic) => {
      const alreadyIn = compareApps.some((a) => a.id === app.id);
      if (!alreadyIn && compareApps.length >= maxCompare) {
        dispatch(setShowCompareMaxModal(true));
        return;
      }
      if (alreadyIn) return;

      // Optimistic update
      dispatch(addToCompare({ app, maxCompare }));
      dispatch(setShowCompare(true));

      CompareAPI.addToCompare(app.id).catch(() => {
        dispatch(removeFromCompare(app.id));
      });
    },
    [compareApps, dispatch, maxCompare]
  );

  const handleRemoveFromCompare = useCallback(
    (appId: string) => {
      dispatch(removeFromCompare(appId));
      CompareAPI.removeFromCompare(appId).catch(() => {});
    },
    [dispatch]
  );

  const handleClearCompare = useCallback(() => {
    dispatch(clearCompare());
    CompareAPI.clearCompare().catch(() => {});
  }, [dispatch]);

  return { handleAddToCompare, handleRemoveFromCompare, handleClearCompare, compareApps, maxCompare };
}
