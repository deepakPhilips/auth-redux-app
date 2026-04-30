# authSlice Detailed Explanation

The `authSlice.ts` file is the heart of the Redux state management for authentication. It manages all user authentication state and actions using Redux Toolkit.

## Overview

A Redux slice is a collection of:

- **State**: The data being managed

- **Reducers**: Functions that modify the state

- **Async Thunks**: Functions that handle asynchronous operations (like API calls)

## Part 1: Type Definitions

### User Interface

```typescript
export interface User {
  id: string;
  email: string;
  name: string;
}
```

This defines the shape of a user object. Every authenticated user has an ID, email, and name.

### AuthState Interface

```typescript
export interface AuthState {
  user: User | null;           // Currently logged-in user (null if not authenticated)
  token: string | null;        // Authentication token (null if not authenticated)
  loading: boolean;            // True while API call is in progress
  error: string | null;        // Error message from failed operations
  isAuthenticated: boolean;    // Quick flag to check if user is logged in
}
```

This defines the complete shape of the authentication state. Every property serves a specific purpose:

| Property | Type | Purpose |
| --- | --- | --- |
| `user` | User | null | Stores the logged-in user's information |
| `token` | string | null | Stores the authentication token for API requests |
| `loading` | boolean | Shows loading spinner while API calls happen |
| `error` | string | null | Displays error messages to the user |
| `isAuthenticated` | boolean | Quick check for protected routes |

### Initial State

```typescript
const initialState: AuthState = {
  user: null,
  token: null,
  loading: false,
  error: null,
  isAuthenticated: false,
};
```

When the app starts (before Redux Persist restores data), the state looks like this. The user is not authenticated, there's no error, and nothing is loading.

## Part 2: Async Thunks

Async thunks are Redux Toolkit's way of handling asynchronous operations. They automatically create three action types: `pending`, `fulfilled`, and `rejected`.

### loginUser Thunk

```typescript
export const loginUser = createAsyncThunk(
  "auth/loginUser",                              // Action type prefix
  async (credentials: AuthCredentials, { rejectWithValue }) => {
    try {
      const response = await mockLoginService(credentials);
      if (!response.success) {
        return rejectWithValue(response.error);  // Reject with error message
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
```

**What it does:**

1. **Takes input**: Email and password credentials

1. **Calls mock service**: Simulates an API call to validate credentials

1. **Handles success**: Returns user and token if validation passes

1. **Handles failure**: Returns error message if validation fails

**Generated actions:**

- `loginUser.pending` - Dispatched when login starts

- `loginUser.fulfilled` - Dispatched when login succeeds

- `loginUser.rejected` - Dispatched when login fails

**Usage in a component:**

```typescript
const dispatch = useAppDispatch();

// User clicks login button
const result = await dispatch(loginUser({ 
  email: "user@example.com", 
  password: "password123" 
}));

if (loginUser.fulfilled.match(result)) {
  // Login successful - navigate to home
  router.replace("/(tabs)");
} else {
  // Login failed - error is in Redux state
}
```

### signupUser Thunk

```typescript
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
```

Similar to `loginUser`, but:

- Takes email, password, AND confirmPassword

- Calls `mockSignupService` instead of `mockLoginService`

- Creates a new user account instead of validating existing credentials

### logoutUser Thunk

```typescript
export const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async (_, { rejectWithValue }) => {  // No input parameters (_)
    try {
      await mockLogoutService();
      return null;  // Logout always returns null
    } catch (error) {
      return rejectWithValue("An error occurred during logout");
    }
  }
);
```

Simpler than login/signup:

- Takes no parameters

- Calls `mockLogoutService`

- Returns null (no user data needed)

## Part 3: Synchronous Reducers

Synchronous reducers are functions that directly modify state without async operations.

```typescript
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
}
```

### clearError

**Purpose**: Remove error messages from the UI

**Usage**:

```typescript
dispatch(clearError());  // Error message disappears
```

### setUser

**Purpose**: Manually set user and token (useful for testing or manual login)

**Usage**:

```typescript
dispatch(setUser({ 
  user: { id: "1", email: "test@example.com", name: "Test User" },
  token: "mock_token_123"
}));
```

### restoreSession

**Purpose**: Restore user session from Redux Persist (called when app launches)

**Usage**:

```typescript
// Called automatically by Redux Persist when app loads
dispatch(restoreSession({ 
  user: savedUser, 
  token: savedToken 
}));
```

## Part 4: Extra Reducers (Async Handlers)

Extra reducers handle the three states of async thunks: `pending`, `fulfilled`, and `rejected`.

### Login Flow

```typescript
builder
  .addCase(loginUser.pending, (state) => {
    state.loading = true;      // Show loading spinner
    state.error = null;        // Clear previous errors
  })
  .addCase(loginUser.fulfilled, (state, action) => {
    state.loading = false;     // Hide loading spinner
    state.user = action.payload.user;
    state.token = action.payload.token;
    state.isAuthenticated = true;
    state.error = null;
  })
  .addCase(loginUser.rejected, (state, action) => {
    state.loading = false;     // Hide loading spinner
    state.error = (action.payload as string) || "Login failed";
    state.isAuthenticated = false;
  });
```

**Step-by-step flow:**

1. **User clicks login** → `loginUser.pending` → `loading = true` (show spinner)

1. **Mock service validates** → Takes ~1 second

1. **Validation succeeds** → `loginUser.fulfilled` → Save user & token, set `isAuthenticated = true`

1. **Component detects ****`isAuthenticated = true`** → Navigates to home screen

**If validation fails:**

1. **User clicks login** → `loginUser.pending` → `loading = true`

1. **Mock service validates** → Takes ~1 second

1. **Validation fails** → `loginUser.rejected` → Set error message, `isAuthenticated = false`

1. **Component displays error** → User sees error message

### Signup Flow

```typescript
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
```

Same pattern as login, but for signup.

### Logout Flow

```typescript
builder
  .addCase(logoutUser.pending, (state) => {
    state.loading = true;
  })
  .addCase(logoutUser.fulfilled, (state) => {
    state.loading = false;
    state.user = null;         // Clear user
    state.token = null;        // Clear token
    state.isAuthenticated = false;
    state.error = null;
  })
  .addCase(logoutUser.rejected, (state, action) => {
    state.loading = false;
    state.error = (action.payload as string) || "Logout failed";
  });
```

On logout success, all user data is cleared.

## Part 5: Exports

```typescript
export const { clearError, setUser, restoreSession } = authSlice.actions;
export default authSlice.reducer;
```

- **Actions**: Exported so components can dispatch them

- **Reducer**: Exported as default so it can be added to the Redux store

## Complete Data Flow Example

### Login Scenario

```
User enters: demo@example.com / password123
                    ↓
User clicks "Login" button
                    ↓
dispatch(loginUser({ email, password }))
                    ↓
loginUser.pending triggered
  → state.loading = true
  → state.error = null
                    ↓
mockLoginService called (1 second delay)
                    ↓
Service validates credentials against mock database
                    ↓
Credentials match! Service returns success
                    ↓
loginUser.fulfilled triggered
  → state.loading = false
  → state.user = { id: "1", email: "demo@example.com", name: "Demo User" }
  → state.token = "mock_token_1_1234567890"
  → state.isAuthenticated = true
  → state.error = null
                    ↓
Redux Persist automatically saves state to AsyncStorage
                    ↓
Component useAppSelector detects isAuthenticated = true
                    ↓
Navigation changes to home screen
                    ↓
Home screen displays user profile
```

### Failed Login Scenario

```
User enters: wrong@example.com / wrongpassword
                    ↓
User clicks "Login" button
                    ↓
dispatch(loginUser({ email, password }))
                    ↓
loginUser.pending triggered
  → state.loading = true
  → state.error = null
                    ↓
mockLoginService called (1 second delay)
                    ↓
Service validates credentials against mock database
                    ↓
Credentials don't match! Service returns error
                    ↓
loginUser.rejected triggered with error message
  → state.loading = false
  → state.error = "Invalid email or password"
  → state.isAuthenticated = false
                    ↓
Component useAppSelector detects error
                    ↓
Error message displayed to user
```

## How Components Use authSlice

### In Login Screen

```typescript
const { loading, error, isAuthenticated } = useAppSelector(
  (state) => state.auth
);
const dispatch = useAppDispatch();

const handleLogin = async () => {
  const result = await dispatch(
    loginUser({ email, password })
  );
  if (loginUser.fulfilled.match(result)) {
    router.replace("/(tabs)");
  }
};
```

### In Home Screen

```typescript
const { user, isAuthenticated } = useAppSelector(
  (state) => state.auth
);
const dispatch = useAppDispatch();

const handleLogout = async () => {
  await dispatch(logoutUser());
  router.replace("/login");
};

return (
  <Text>Welcome, {user?.name}!</Text>
);
```

## Key Concepts

| Concept | Explanation |
| --- | --- |
| **Slice** | A collection of related state, reducers, and actions |
| **Async Thunk** | A function that handles async operations and auto-generates pending/fulfilled/rejected actions |
| **Reducer** | A pure function that takes current state and action, returns new state |
| **Action** | An object describing what happened (e.g., "user logged in") |
| **Payload** | The data sent with an action |
| **Extra Reducers** | Handlers for actions from other slices (like async thunks) |
| **Redux Persist** | Automatically saves state to AsyncStorage and restores it on app launch |

## Summary

The `authSlice` manages the complete authentication lifecycle:

1. **Initial state**: User not logged in

1. **Login/Signup**: Async thunks call mock service, update state based on success/failure

1. **Session persistence**: Redux Persist saves state automatically

1. **Logout**: Clears all user data

1. **Components**: Use `useAppSelector` to read state and `useAppDispatch` to trigger actions

This architecture keeps authentication logic centralized, making it easy to test, debug, and modify.

