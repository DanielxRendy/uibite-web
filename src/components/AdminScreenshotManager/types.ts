export interface ScreenAiAnalysis {
  uxGoal: string | null;
  funnelStage: "awareness" | "activation" | "retention" | "referral" | "revenue" | null;
  designPatterns: string[];
  weaknesses: string[];
  psychologyPrinciples: string[];
  conversionRisk: "low" | "medium" | "high" | null;
  accessibilityIssues: string[];
  generatedAt: string | null;
}

export interface Screenshot {
  id: string;
  name: string;
  category: string;
  image: string;
  description: string;
  appId?: string;
  colors?: Array<{
    hex: string;
    rgb: { r: number; g: number; b: number };
    percentage: number;
  }>;
  modul: string;
  dominantColor?: string;
  order?: number;
  tags: string[];
  uiPatterns?: string[];
  aiAnalysis?: ScreenAiAnalysis | null;
}

export interface BulkFileItem {
  file: File;
  name: string;
}

export interface AdminScreenshotManagerProps {
  appId?: string;
  isHideCategory?: boolean;
  filterOnlyShowIfHasModul?: boolean;
}

export type ReorderLevel = "app" | "module" | "category" | "screenshot";

export interface FormData {
  name: string;
  category: string;
  image: string;
  description: string;
  appId: string;
  module: string;
  tags: string[];
}

export interface EditFormData {
  id: string;
  name: string;
  category: string;
  appId: string;
  module: string;
  tags: string;
  description: string;
  uiPatterns: string;
}
