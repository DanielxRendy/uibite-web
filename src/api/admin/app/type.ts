export type TAppPost = {
  name: string;
  category: string;
  subcategory: string;
  platform: "iOS" | "Android" | "Both";
  iconUrl: string;
  screenshots: File[];
  description: string;
  downloads: string;
  rating: number;
  tags: string[];
  color: string;
  company: string;
  icon?: File;
  countries: string[];
  linkPlayStore?: string;
  linkAppStore?: string;
  linkWebsite?: string;
  packageName?: string;
};
export type TAppPut = {
  oldScreenshot: string[];
  appId: string;
  oldIcon: string;
} & TAppPost;

export type TAppRes = {
  _id: string;
  name: string;
  category: {
    _id: string;
    name: string;
  };
  subcategory: {
    _id: string;
    name: string;
  };
  platform: "iOS" | "Android" | "Both";
  iconUrl: string;
  screenshots: string[];
  screens: string[];
  description: string;
  downloads: string;
  rating: number;
  tags: string[];
  color: string;
  company: string;
  featured: boolean;
  trending: boolean;
  order: number;
  createdAt: Date;
  deletedAt: Date | null;
  updatedAt: Date | null;
  createdBy: string | null; // Referencing User
  deletedBy: string | null; // Referencing User or null
  updatedBy: string | null; // Referencing User or null
  iconFile?: string;
  countries?: string[];
  linkPlayStore?: string;
  linkAppStore?: string;
  linkWebsite?: string;
  packageName?: string | null;
  competitors?: string[];
  aiComparison?: {
    verdict: string | null;
    marketPosition: string | null;
    uniqueDifferentiators: string[];
    competitiveAdvantages: string[];
    competitiveWeaknesses: string[];
    opportunities: string[];
    threats: string[];
    competitorInsights: Array<{ name: string; advantage: string; weakness: string }>;
    generatedAt: string | null;
  } | null;
};

export type TScreenResPublic = {
  _id: string;
  app: {
    _id: string;
    name: string;
  };
  modul: {
    _id: string;
    name: string;
  };
  name: string;
  category: string;
  image: string;
  description: string;
  tags: string[];
  createdAt: string;
  updatedAt: string | null;
  createdBy: string;
  originalName?: string;
  __v: number;
  order?: number;
  aiAnalysis?: {
    uxGoal: string | null;
    funnelStage: string | null;
    designPatterns: string[];
    weaknesses: string[];
    psychologyPrinciples: string[];
    conversionRisk: string | null;
    accessibilityIssues: string[];
    generatedAt: string | null;
  } | null;
};

export type TAppResPublic = {
  _id: string;
  category: {
    _id: string;
    name: string;
  };
  subcategory: {
    _id: string;
    name: string;
  };
  platform: "Android" | "iOS" | "Both";
  iconUrl: string;
  screenshots: string[];
  screens: TScreenResPublic[];
  description: string;
  downloads: string;
  rating: number;
  tags: string[];
  color: string;
  company: string;
  featured: boolean;
  trending: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  createdBy: string;
  updatedBy: string;
  deletedBy: string | null;
  name: string;
  iconFile?: string;
  isLiked: boolean;
  countries?: string[];
  linkPlayStore?: string;
  linkAppStore?: string;
  linkWebsite?: string;
  competitors?: Array<{
    _id: string;
    name: string;
    iconFile?: string;
    iconUrl?: string;
  }>;
  aiInsights?: {
    coreStrength?: string;
    coreWeakness?: string;
    positioning?: string;
    strategicInsight?: string;
    finalSummary?: string;
    keyMarkets?: string[];
    uxPrinciples?: string[];
    monetizationModel?: string[];
    strategicTakeaways?: string[];
    marketReality?: {
      metrics?: string;
      behavioralInsight?: string;
      insight?: string;
    };
    marketingSystem?: {
      branding?: string;
      growth?: string;
      monetizationApproach?: string;
      distribution?: string;
    };
    uxProblems?: Array<{
      name: string;
      description: string;
      impact: string;
    }>;
    marketSpecificInsight?: string;
    generatedAt?: string;
  };
};
