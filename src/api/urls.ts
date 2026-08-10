const URL_API = {
  ADMIN: {
    AUTH: {
      V1: {
        LOGIN: "/api/v1/admin/auth/login",
        LOGOUT: "/api/v1/admin/auth/logout",
        CHECK_LOGIN: "/api/v1/admin/auth/check-login",
      },
    },
    MODUL: {
      V1: {
        CREATE: "/api/v1/admin/modul/create",
        UPDATE: "/api/v1/admin/modul/update",
        GET_LIST: "/api/v1/admin/modul/get-list",
        DELETE: "/api/v1/admin/modul/delete",
      },
    },
    APP: {
      V1: {
        CREATE: "/api/v1/admin/app/create",
        DETAIL: "/api/v1/admin/app/detail",
        UPDATE: "/api/v1/admin/app/update",
        GET_LIST: "/api/v1/admin/app/get-list",
        GET_LIST_TABLE: "/api/v1/admin/app/get-list-table",
        DELETE: "/api/v1/admin/app/delete",
        AI_COMPARE: "/api/v1/admin/app/ai-compare",
        UPDATE_ORDER: "/api/v1/admin/app/update-order",
      },
    },
    SCREEN: {
      V1: {
        CREATE: "/api/v1/admin/screen/create",
        UPDATE: "/api/v1/admin/screen/update",
        UPDATE_ORDER: "/api/v1/admin/screen/update-order",
        GET_LIST: "/api/v1/admin/screen/get-list",
        DELETE: "/api/v1/admin/screen/delete",
        BULK_UPLOAD: "/api/v1/admin/screen/bulk-upload",
        ANALYZE: "/api/v1/admin/screen/analyze",
      },
    },
    CATEGORY: {
      V1: {
        CREATE: "/api/v1/admin/category/create",
        UPDATE: "/api/v1/admin/category/update",
        GET_LIST: "/api/v1/admin/category/get-list",
        DELETE: "/api/v1/admin/category/delete",
      },
    },
    SUBCATEGORY: {
      V1: {
        CREATE: "/api/v1/admin/subcategory/create",
        UPDATE: "/api/v1/admin/subcategory/update",
        GET_LIST: "/api/v1/admin/subcategory/get-list",
        DELETE: "/api/v1/admin/subcategory/delete",
      },
    },
    SCREEN_CATEGORY: {
      V1: {
        CREATE: "/api/v1/admin/screen-category/create",
        UPDATE: "/api/v1/admin/screen-category/update",
        GET_LIST: "/api/v1/admin/screen-category/get-list",
        DELETE: "/api/v1/admin/screen-category/delete",
      },
    },
    COMPONENT: {
      V1: {
        CREATE: "/api/v1/admin/component/create",
        UPDATE: "/api/v1/admin/component/update",
        GET_LIST: "/api/v1/admin/component/get-list",
        DELETE: "/api/v1/admin/component/delete",
      },
    },
    PLANS: {
      V1: {
        CREATE: "/api/v1/admin/plans/create",
        UPDATE: "/api/v1/admin/plans/update",
        GET_LIST: "/api/v1/admin/plans/get-list",
        DELETE: "/api/v1/admin/plans/delete",
        DETAIL: "/api/v1/admin/plans/detail",
      },
    },
    GLOBAL_COMPONENT: {
      V1: {
        CREATE: "/api/v1/admin/global-component/create",
        UPDATE: "/api/v1/admin/global-component/update",
        GET_LIST: "/api/v1/admin/global-component/get-list",
        DELETE: "/api/v1/admin/global-component/delete",
        DETAIL: "/api/v1/admin/global-component/detail",
      },
    },
    CATEGORY_GLOBAL_COMPONENT: {
      V1: {
        CREATE: "/api/v1/admin/category-global-component/create",
        UPDATE: "/api/v1/admin/category-global-component/update",
        GET_LIST: "/api/v1/admin/category-global-component/get-list",
        DELETE: "/api/v1/admin/category-global-component/delete",
      },
    },
    USERS: {
      V1: {
        GET_LIST: "/api/v1/admin/users/get-list",
        CHANGE_PASSWORD: "/api/v1/admin/users/change-password",
      },
    },
    TOP10_CONFIG: {
      V1: {
        DETAIL: "/api/v1/admin/top10-config/detail",
        UPDATE_MODE: "/api/v1/admin/top10-config/update-mode",
        UPDATE_APPS: "/api/v1/admin/top10-config/update-apps",
      },
    },
    HIT: {
      V1: {
        CREATE: "/api/v1/admin/hit/create",
        UPDATE: "/api/v1/admin/hit/update",
        GET_LIST: "/api/v1/admin/hit/get-list",
        DELETE: "/api/v1/admin/hit/delete",
      },
    },
    AI_USAGE: {
      V1: {
        GET_STATS: "/api/v1/admin/ai-usage",
      },
    },
  },
  USER: {
    APP: {
      V1: {
        DETAIL: "/api/v1/user/app/detail",
        GET_LIST: "/api/v1/user/app/get-list",
        GET_LIST_FAVORITES: "/api/v1/user/app/get-list-favorites",
        GET_COUNTRIES: "/api/v1/user/app/countries",
        TRACK_VIEW: "/api/v1/user/app/track-view",
        TOP10_MONTH: "/api/v1/user/app/top10-month",
      },
    },
    SCREEN: {
      V1: {
        GET_LIST: "/api/v1/user/screen/get-list",
        DOWNLOAD: "/api/v1/user/screen/download",
        AI_ANALYSIS: "/api/v1/user/screen/ai-analysis",
      },
    },
    CATEGORY: {
      V1: {
        GET_LIST: "/api/v1/user/category/get-list",
      },
    },
    SUBCATEGORY: {
      V1: {
        GET_LIST: "/api/v1/user/subcategory/get-list",
      },
    },
    MODUL: {
      V1: {
        GET_LIST: "/api/v1/user/modul/get-list",
        DETAIL: "/api/v1/user/modul/detail",
      },
    },
    AUTH: {
      V1: {
        LOGIN: "/api/v1/user/auth/login",
        REGISTER: "/api/v1/user/auth/register",
        LOGOUT: "/api/v1/user/auth/logout",
        CHECK_LOGIN: "/api/v1/user/auth/check-login",
        LOGIN_GOOGLE: "/api/v1/user/auth/google-login",
        SIGNUP_GOOGLE: "/api/v1/user/auth/google-signup",
        FORGOT_PASSWORD: "/api/v1/user/auth/forgot-password",
        RESET_PASSWORD: "/api/v1/user/auth/reset-password",
      },
    },
    APP_LIKE: {
      V1: {
        LIKE: "/api/v1/user/app-like/like",
        DISLIKE: "/api/v1/user/app-like/dislike",
      },
    },
    SUBSCRIPTION: {
      V1: {
        GET_PLANS: "/api/v1/user/subscription/plans",
        CREATE_CHECKOUT: "/api/v1/user/subscription/checkout",
        GET_CURRENT: "/api/v1/user/subscription/current",
        CANCEL: "/api/v1/user/subscription/cancel",
        REACTIVATE: "/api/v1/user/subscription/reactivate",
        GET_PAYMENT_HISTORY: "/api/v1/user/subscription/payment-history",
        CREATE_BILLING_PORTAL: "/api/v1/user/subscription/billing-portal",
        CHECK_STATUS: "/api/v1/user/subscription/status",
        VERIFY_SESSION: "/api/v1/user/subscription/verify-session",
      },
    },
    GLOBAL_COMPONENT: {
      V1: {
        GET_LIST: "/api/v1/user/global-component/get-list",
        DETAIL: "/api/v1/user/global-component/detail",
      },
    },
    COMPARE: {
      V1: {
        BASE: "/api/v1/user/compare",
        GET: "/api/v1/user/compare",
        ADD: "/api/v1/user/compare",
        CLEAR: "/api/v1/user/compare",
      },
    },
    BOOKMARK: {
      V1: {
        BASE: "/api/v1/user/bookmarks",
        CHECK: "/api/v1/user/bookmarks/check",
      },
    },
    SEARCH: {
      V1: {
        SMART: "/api/v1/user/search/smart",
      },
    },
  },
};

export default URL_API;
