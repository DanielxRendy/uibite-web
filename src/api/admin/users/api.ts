import { axiosInstanceWithAuth } from "@/lib/axiosConfig";
import URL_API from "../../urls";
import { TAdminUser, TAdminUserListResponse, TChangePasswordPayload } from "./type";

const getList = async (params?: { page?: number; limit?: number; search?: string }) => {
  const response = await axiosInstanceWithAuth.get<TAdminUserListResponse>(
    URL_API.ADMIN.USERS.V1.GET_LIST,
    { params }
  );
  return response.data;
};

const changePassword = async (id: string, payload: TChangePasswordPayload) => {
  const response = await axiosInstanceWithAuth.put<{
    success: boolean;
    data: TAdminUser;
    message: string;
  }>(`${URL_API.ADMIN.USERS.V1.CHANGE_PASSWORD}/${id}`, payload);
  return response.data;
};

const AdminUsersAPI = {
  getList,
  changePassword,
};

export default AdminUsersAPI;
