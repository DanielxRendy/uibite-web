export type TBookmark = {
  _id: string;
  screenId: string;
  image: string;
  name: string;
  appId: string;
  appName: string;
  moduleId?: string | null;
  moduleName?: string | null;
  folder: string;
  note: string;
  tags: string[];
  savedAt: string;
};

export type TBookmarkFolder = {
  name: string;
  count: number;
};

export type TPayloadSaveBookmark = {
  screenId: string;
  image: string;
  name: string;
  appId: string;
  appName: string;
  folder: string;
  note: string;
  tags: string[];
  moduleId?: string;
  moduleName?: string;
};
