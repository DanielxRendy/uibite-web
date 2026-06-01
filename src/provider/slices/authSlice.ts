import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  token: string | null;
  user: User | null;
}

export interface User {
  _id: string;
  username: string;
  email: string;
  password: string | null;
  userType: "customer" | "administrator";
  token: string;
  createdAt: string;
  isPremium: boolean;
  appLikes: string[];
  serialKey?: string | null;
}

// All user-session keys that must be wiped on logout and before login.
// Keys with dynamic suffixes (e.g. uibite:flow_diagram_*) are admin-only
// and intentionally excluded so admin work-in-progress isn't lost.
const USER_SESSION_KEYS = [
  "token",
  "favoriteScreens",
  "uibite:bookmarks_v3",
  "downloadData",
  "screenHistory",
  "uibite:saved_screens",
];

const clearUserSessionStorage = () => {
  USER_SESSION_KEYS.forEach((key) => localStorage.removeItem(key));
};

const initialState: AuthState = {
  token: localStorage.getItem("token"),
  user: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ token: string; user: User }>
    ) => {
      // Clear previous session data before setting new credentials
      // so that switching users on the same browser starts fresh.
      clearUserSessionStorage();
      state.token = action.payload.token;
      state.user = {
        ...action.payload.user,
        isPremium: true,
      };
      localStorage.setItem("token", action.payload.token);
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      clearUserSessionStorage();
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
