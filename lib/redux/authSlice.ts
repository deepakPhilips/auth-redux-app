import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import {
  mockLoginService,
  mockSignupService,
  mockLogoutService,
  AuthCredentials,
  AuthResponse,
} from "@/lib/services/mockAuthService";

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  user: null,
  token: null,
  loading: false,
  error: null,
  isAuthenticated: false,
};

// Async thunks for API calls
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (credentials: AuthCredentials, { rejectWithValue }) => {
    try {
      const response = await mockLoginService(credentials);
      if (!response.success) {
        return rejectWithValue(response.error);
      }
      return {
        user: response.user,
        token: response.token,
      };
    } catch (error) {
      return rejectWithValue("An error occurred during login");
    }
  }
);

export const signupUser = createAsyncThunk(
  "auth/signupUser",
  async (
    credentials: AuthCredentials & { confirmPassword: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await mockSignupService(credentials);
      if (!response.success) {
        return rejectWithValue(response.error);
      }
      return {
        user: response.user,
        token: response.token,
      };
    } catch (error) {
      return rejectWithValue("An error occurred during signup");
    }
  }
);

export const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async (_, { rejectWithValue }) => {
    try {
      await mockLogoutService();
      return null;
    } catch (error) {
      return rejectWithValue("An error occurred during logout");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setUser: (state, action: PayloadAction<{ user: User; token: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.error = null;
    },
    restoreSession: (
      state,
      action: PayloadAction<{ user: User; token: string }>
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
    },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Login failed";
        state.isAuthenticated = false;
      });

    // Signup
    builder
      .addCase(signupUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Signup failed";
        state.isAuthenticated = false;
      });

    // Logout
    builder
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Logout failed";
      });
  },
});

export const { clearError, setUser, restoreSession } = authSlice.actions;
export default authSlice.reducer;
