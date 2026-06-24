export type TSearchMode = "apps" | "screens" | "modules";

export type TSmartSearchPayload = {
  query: string;
  mode: TSearchMode;
};

export type TSearchScreenResult = {
  _id: string;
  name: string;
  description?: string;
  image: string;
  tags?: string[];
  uiPatterns?: string[];
  category?: { _id: string; name: string } | null;
  modul?: { _id: string; name: string } | null;
  app?: { _id: string; name: string; iconUrl?: string } | null;
};

export type TSearchModuleResult = {
  _id: string;
  name: string;
  description?: string | null;
  flowType?: string | null;
};

export type TSmartSearchResponse<TResult = any> = {
  mode: TSearchMode;
  results: TResult[];
  interpreted: string[];
  aiUsed: boolean;
};
