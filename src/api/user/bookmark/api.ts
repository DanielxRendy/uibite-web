import { axiosInstanceWithAuth } from "@/lib/axiosConfig";
import URL_API from "../../urls";
import { TPayloadAddScreen, TPayloadUpdateScreen } from "./type";

const BASE = URL_API.USER.BOOKMARK.V1.BASE;

const getList = async () => {
  const response = await axiosInstanceWithAuth.get(BASE);
  return response.data;
};

const create = async (name: string) => {
  const response = await axiosInstanceWithAuth.post(BASE, { name });
  return response.data;
};

const rename = async (bookmarkId: string, name: string) => {
  const response = await axiosInstanceWithAuth.patch(`${BASE}/${bookmarkId}`, { name });
  return response.data;
};

const remove = async (bookmarkId: string) => {
  const response = await axiosInstanceWithAuth.delete(`${BASE}/${bookmarkId}`);
  return response.data;
};

const addScreen = async (bookmarkId: string, payload: TPayloadAddScreen) => {
  const response = await axiosInstanceWithAuth.post(`${BASE}/${bookmarkId}/screens`, payload);
  return response.data;
};

const removeScreen = async (bookmarkId: string, screenId: string) => {
  const response = await axiosInstanceWithAuth.delete(
    `${BASE}/${bookmarkId}/screens/${encodeURIComponent(screenId)}`
  );
  return response.data;
};

const updateScreen = async (
  bookmarkId: string,
  screenId: string,
  payload: TPayloadUpdateScreen
) => {
  const response = await axiosInstanceWithAuth.patch(
    `${BASE}/${bookmarkId}/screens/${encodeURIComponent(screenId)}`,
    payload
  );
  return response.data;
};

const checkScreen = async (screenId: string) => {
  const response = await axiosInstanceWithAuth.get(URL_API.USER.BOOKMARK.V1.CHECK, {
    params: { screenId },
  });
  return response.data;
};

const BookmarkAPI = {
  getList,
  create,
  rename,
  remove,
  addScreen,
  removeScreen,
  updateScreen,
  checkScreen,
};

export default BookmarkAPI;
