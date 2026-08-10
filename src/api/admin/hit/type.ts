export type THitApp = {
  _id: string;
  name: string;
  iconUrl: string;
  company: string;
  platform: "iOS" | "Android" | "Both";
};

export type THit = {
  name: string;
  categoryId: string;
  description: string;
  appIds: string[];
};

export type THitPut = {
  hitId: string;
} & THit;

export type THitRes = {
  _id: string;
  name: string;
  description: string;
  category: {
    _id: string;
    name: string;
  } | null;
  apps: THitApp[];
  createdAt: string;
  updatedAt: string | null;
};
