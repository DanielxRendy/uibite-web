export type TBookmarkScreen = {
  screenId: string;
  image: string;
  name: string;
  appId: string;
  appName: string;
  moduleId?: string | null;
  moduleName?: string | null;
  note: string;
  tags: string[];
  savedAt: string;
};

export type TBookmark = {
  _id: string;
  name: string;
  screens: TBookmarkScreen[];
  createdAt: string;
  updatedAt?: string | null;
};

export type TPayloadAddScreen = {
  screenId: string;
  image: string;
  name: string;
  appId: string;
  appName: string;
  moduleId?: string;
  moduleName?: string;
  note?: string;
  tags?: string[];
};

export type TPayloadUpdateScreen = {
  note?: string;
  tags?: string[];
};
