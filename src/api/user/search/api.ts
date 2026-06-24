import { axiosInstanceWithAuth } from "@/lib/axiosConfig";
import URL_API from "../../urls";
import { TSmartSearchPayload, TSmartSearchResponse } from "./type";

const smartSearch = async (payload: TSmartSearchPayload) => {
  const response = await axiosInstanceWithAuth.post<{
    success: boolean;
    data: TSmartSearchResponse;
    message: string;
  }>(URL_API.USER.SEARCH.V1.SMART, payload);
  return response.data;
};

const SmartSearchAPI = {
  smartSearch,
};

export default SmartSearchAPI;
