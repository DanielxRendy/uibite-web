import { BulkFileItem } from "@/components/AdminScreenshotManager";

export type TScreenPost = {
  app: string;
  name: string;
  category: string;
  description: string;
  modul: string;
  image: File;
  tags: string[];
};

export type TScreenPut = {
  screenId: string;
} & TScreenPost;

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
  createdBy: string | null; // Referencing User
  deletedBy: string | null; // Referencing User or null
  updatedBy: string | null; // Referencing User or null
  order?: number;
};

export type TScreenPostBulk = {
  app: string;
  category: string;
  modul: string;
  screens: File[];
  filesName: string[];
  description: string;
  tags: string[];
};

export type TScreenUpdateOrder = {
  id: string;
  order: number;
};

export type TScreenUpdateOrderPayload = {
  // appId: string;
  screens: TScreenUpdateOrder[];
};
