import { axiosInstanceWithAuth } from "@/lib/axiosConfig";
import URL_API from "../../urls";

const getCompare = async () => {
  const response = await axiosInstanceWithAuth.get(URL_API.USER.COMPARE.V1.GET);
  return response.data;
};

const addToCompare = async (appId: string) => {
  const response = await axiosInstanceWithAuth.post(URL_API.USER.COMPARE.V1.ADD, { appId });
  return response.data;
};

const removeFromCompare = async (appId: string) => {
  const response = await axiosInstanceWithAuth.delete(
    `${URL_API.USER.COMPARE.V1.BASE}/${appId}`
  );
  return response.data;
};

const clearCompare = async () => {
  const response = await axiosInstanceWithAuth.delete(URL_API.USER.COMPARE.V1.CLEAR);
  return response.data;
};

const CompareAPI = {
  getCompare,
  addToCompare,
  removeFromCompare,
  clearCompare,
};

export default CompareAPI;
