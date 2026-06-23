import { useTypedSelector } from "@/hooks/use-typed-selector";
import { RootState } from "@/provider/store";

/**
 * Single source of truth for "is this user Pro" in the UI.
 * Backed by the `isPremium` flag the backend now computes from the
 * user's real subscription status (see Backend/src/utils/subscriptionHelper.ts).
 */
export const useIsPro = (): boolean => {
  const user = useTypedSelector((state: RootState) => state.auth.user);
  return Boolean(user?.isPremium);
};
