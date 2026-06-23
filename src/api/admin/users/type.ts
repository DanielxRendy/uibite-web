export type TAdminUserSubscription = {
  planName: string;
  planSlug: "pro" | "business" | "lifetime";
  status: "active" | "canceled" | "past_due" | "incomplete" | "trialing" | "unpaid";
  currentPeriodEnd: string;
  interval: "month" | "year" | "lifetime";
  isLifetime?: boolean;
};

export type TAdminUser = {
  _id: string;
  username: string;
  email: string;
  userType: "customer" | "administrator";
  isPremium: boolean;
  createdAt: string;
  subscription?: TAdminUserSubscription;
};

export type TAdminUserListResponse = {
  success: boolean;
  data: TAdminUser[];
  total: number;
  page: number;
  limit: number;
  message: string;
};

export type TChangePasswordPayload = {
  newPassword: string;
};
