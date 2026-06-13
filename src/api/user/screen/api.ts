import { axiosInstanceNoAuth, axiosInstanceWithAuth } from "@/lib/axiosConfig";
import URL_API from "../../urls";

const getAll = async (data?: { app: string }) => {
  let search = "";
  if (data && data.app) {
    search = `?app=${data.app}`;
  }

  const response = await axiosInstanceNoAuth.get(
    `${URL_API.USER.SCREEN.V1.GET_LIST}${search}`
  );
  return response.data;
};

const download = async (filter: { category?: string; app?: string }) => {
  try {
    const params = new URLSearchParams();
    if (filter.category) params.append("category", filter.category);
    if (filter.app) params.append("app", filter.app);

    // Add timestamp to prevent caching
    params.append("_t", Date.now().toString());

    const requestUrl = `${URL_API.USER.SCREEN.V1.DOWNLOAD}?${params.toString()}`;

    const response = await axiosInstanceWithAuth.get(requestUrl, {
      headers: { "Cache-Control": "no-cache", Pragma: "no-cache" },
      responseType: "blob",
    });

    const blob = new Blob([response.data], { type: "application/zip" });

    // Create download link
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;

    // Create better filename based on filter
    let filename = "screens";
    if (filter.category) filename += `_category`;
    if (filter.app) filename += `_app`;
    filename += ".zip";

    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    return { success: true };
  } catch (error: any) {
    console.error("Download error:", error);
    console.error("Error response:", error.response);
    throw error;
  }
};

const getAiAnalysis = async (screenId: string) => {
  const response = await axiosInstanceNoAuth.get(
    `${URL_API.USER.SCREEN.V1.AI_ANALYSIS}/${screenId}`
  );
  return response.data;
};

const ScreenAPI = {
  getAll,
  download,
  getAiAnalysis,
};

export default ScreenAPI;
