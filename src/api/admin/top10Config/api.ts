import { axiosInstanceWithAuth } from "@/lib/axiosConfig";
import URL_API from "../../urls";
import { TTop10ConfigMode } from "./type";

const getConfig = async () => {
  const response = await axiosInstanceWithAuth.get(
    URL_API.ADMIN.TOP10_CONFIG.V1.DETAIL
  );
  return response.data;
};

const updateMode = async (mode: TTop10ConfigMode) => {
  const response = await axiosInstanceWithAuth.put(
    URL_API.ADMIN.TOP10_CONFIG.V1.UPDATE_MODE,
    { mode }
  );
  return response.data;
};

const updateManualApps = async (appIds: string[]) => {
  const response = await axiosInstanceWithAuth.put(
    URL_API.ADMIN.TOP10_CONFIG.V1.UPDATE_APPS,
    { appIds }
  );
  return response.data;
};

const Top10ConfigAPI = {
  getConfig,
  updateMode,
  updateManualApps,
};

export default Top10ConfigAPI;
