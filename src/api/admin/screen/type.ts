import { BulkFileItem } from "@/components/AdminScreenshotManager";

export type TScreenPost = {
  app: string;
  name: string;
  category: string;
  description: string;
  modul: string;
  image: File;
  tags: string[];
  uiPatterns?: string[];
};

export type TScreenPut = {
  screenId: string;
} & TScreenPost;

export type TScreenAiAnalysis = {
  uxGoal: string | null;
  funnelStage: "awareness" | "activation" | "retention" | "referral" | "revenue" | null;
  designPatterns: string[];
  weaknesses: string[];
  psychologyPrinciples: string[];
  conversionRisk: "low" | "medium" | "high" | null;
  accessibilityIssues: string[];
  generatedAt: string | null;
};

export type TScreenRes = {
  _id: string;
  app: string | null;
  name: string;
  category: string;
  image: string;
  description: string;
  tags: string[];
  modul: string | null;
  createdAt: Date;
  originalName?: string;
  deletedAt: Date | null;
  updatedAt: Date | null;
  createdBy: string | null;
  deletedBy: string | null;
  updatedBy: string | null;
  order?: number;
  uiPatterns?: string[];
  aiAnalysis?: TScreenAiAnalysis | null;
};

export type TScreenPostBulk = {
  app: string;
  category: string;
  modul: string;
  screens: File[];
  filesName: string[];
  description: string;
  tags: string[];
  uiPatterns?: string[];
};

export type TScreenUpdateOrder = {
  id: string;
  order: number;
};

export type TScreenUpdateOrderPayload = {
  // appId: string;
  screens: TScreenUpdateOrder[];
};
