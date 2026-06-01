import { axiosInstanceWithAuth } from "@/lib/axiosConfig";
import URL_API from "../../urls";
import { TPayloadSaveBookmark } from "./type";

const getList = async (params?: {
  folder?: string;
  tag?: string;
  q?: string;
  page?: number;
  limit?: number;
}) => {
  const response = await axiosInstanceWithAuth.get(
    URL_API.USER.BOOKMARK.V1.GET_LIST,
    { params }
  );
  return response.data;
};

const getFolders = async () => {
  const response = await axiosInstanceWithAuth.get(
    URL_API.USER.BOOKMARK.V1.GET_FOLDERS
  );
  return response.data;
};

const getTags = async () => {
  const response = await axiosInstanceWithAuth.get(
    URL_API.USER.BOOKMARK.V1.GET_TAGS
  );
  return response.data;
};

const save = async (payload: TPayloadSaveBookmark) => {
  const response = await axiosInstanceWithAuth.post(
    URL_API.USER.BOOKMARK.V1.SAVE,
    payload
  );
  return response.data;
};

const remove = async (screenId: string) => {
  const response = await axiosInstanceWithAuth.delete(
    `${URL_API.USER.BOOKMARK.V1.BASE}/${encodeURIComponent(screenId)}`
  );
  return response.data;
};

const updateFolder = async (screenId: string, folder: string) => {
  const response = await axiosInstanceWithAuth.patch(
    `${URL_API.USER.BOOKMARK.V1.BASE}/${encodeURIComponent(screenId)}/folder`,
    { folder }
  );
  return response.data;
};

const updateNote = async (screenId: string, note: string) => {
  const response = await axiosInstanceWithAuth.patch(
    `${URL_API.USER.BOOKMARK.V1.BASE}/${encodeURIComponent(screenId)}/note`,
    { note }
  );
  return response.data;
};

const renameFolder = async (oldName: string, newName: string) => {
  const response = await axiosInstanceWithAuth.patch(
    `${URL_API.USER.BOOKMARK.V1.FOLDERS}/${encodeURIComponent(oldName)}`,
    { newName }
  );
  return response.data;
};

const deleteFolder = async (name: string, deleteScreens: boolean) => {
  const response = await axiosInstanceWithAuth.delete(
    `${URL_API.USER.BOOKMARK.V1.FOLDERS}/${encodeURIComponent(name)}`,
    { params: { deleteScreens } }
  );
  return response.data;
};

const createFolder = async (name: string) => {
  const response = await axiosInstanceWithAuth.post(
    URL_API.USER.BOOKMARK.V1.CREATE_FOLDER,
    { name }
  );
  return response.data;
};

const BookmarkAPI = {
  getList,
  getFolders,
  getTags,
  createFolder,
  save,
  remove,
  updateFolder,
  updateNote,
  renameFolder,
  deleteFolder,
};

export default BookmarkAPI;
