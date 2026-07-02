export type TTop10ConfigMode = "auto" | "manual";

export type TTop10ConfigApp = {
  _id: string;
  name: string;
  iconUrl: string;
  company: string;
  platform: "iOS" | "Android" | "Both";
};

export type TTop10ManualEntry = {
  app: TTop10ConfigApp;
  rank: number;
};

export type TTop10ConfigRes = {
  _id: string;
  mode: TTop10ConfigMode;
  manualApps: TTop10ManualEntry[];
  updatedAt: string | null;
};
