import { useEffect } from "react";
import CompareAPI from "@/api/user/compare/api";
import { adapterSingleAppBEToFEPublic } from "@/utils/adapterBEToFE";
import { useTypedSelector, useAppDispatch } from "@/hooks/use-typed-selector";
import { setCompareApps, clearCompare } from "@/provider/slices/compareSlice";

export default function CompareInitializer() {
  const token = useTypedSelector((s) => s.auth.token);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!token) {
      dispatch(clearCompare());
      return;
    }
    CompareAPI.getCompare()
      .then((res) => {
        const apps = (res.data ?? []).map(adapterSingleAppBEToFEPublic);
        dispatch(setCompareApps(apps));
      })
      .catch(() => {});
  }, [token, dispatch]);

  return null;
}
