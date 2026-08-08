import { axiosInstanceWithAuth } from "@/lib/axiosConfig";
import URL_API from "../../urls";

export interface AiUsageByMode {
  requests: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
}

export interface AiUsageByDay {
  date: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
}

export interface AiUsageStats {
  period: string;
  totalRequests: number;
  aiRequests: number;
  cacheHits: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalCostUsd: number;
  avgAiDurationMs: number;
  byMode: Record<string, AiUsageByMode>;
  byDay: AiUsageByDay[];
}

const getStats = async (days = 30): Promise<{ success: boolean; data: AiUsageStats }> => {
  const response = await axiosInstanceWithAuth.get(URL_API.ADMIN.AI_USAGE.V1.GET_STATS, {
    params: { days },
  });
  return response.data;
};

const AiUsageAPI = { getStats };
export default AiUsageAPI;
