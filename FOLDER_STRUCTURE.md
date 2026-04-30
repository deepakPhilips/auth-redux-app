# Auth Redux App - Folder Structure

This document explains the complete folder structure of the React Native authentication app with Redux Toolkit.

## Root Level Files

| File | Purpose |
|------|---------|
| `app.config.ts` | Expo configuration file with app metadata, branding, and platform settings |
| `package.json` | Project dependencies and npm scripts |
| `tailwind.config.js` | Tailwind CSS configuration for NativeWind styling |
| `theme.config.js` | Theme color palette definition (shared by Tailwind and runtime) |
| `tsconfig.json` | TypeScript configuration |
| `design.md` | Mobile app interface design specifications |
| `todo.md` | Project feature tracking and completion status |

## Directory Structure

```
auth-redux-app/
├── app/                          # Expo Router - App navigation and screens
│   ├── _layout.tsx              # Root layout with Redux Provider and PersistGate
│   ├── login.tsx                # Login screen with email/password form
│   ├── signup.tsx               # Signup screen with registration form
│   ├── (tabs)/                  # Tab-based navigation group
│   │   ├── _layout.tsx          # Tab bar configuration
│   │   └── index.tsx            # Home screen (authenticated user dashboard)
│   └── oauth/                   # OAuth callback handler
│       └── callback.tsx         # OAuth redirect handler
│
├── lib/                          # Core libraries and utilities
│   ├── redux/                   # Redux Toolkit state management
│   │   ├── store.ts             # Redux store configuration with persist
│   │   ├── authSlice.ts         # Auth reducer with login/signup/logout actions
│   │   └── hooks.ts             # Custom Redux hooks (useAppDispatch, useAppSelector)
│   │
│   ├── services/                # API and mock services
│   │   └── mockAuthService.ts   # Mock authentication service with login/signup logic
│   │
│   ├── _core/                   # Core framework utilities
│   │   ├── theme.ts             # Runtime theme palette builder
│   │   ├── nativewind-pressable.ts # NativeWind Pressable configuration
│   │   └── manus-runtime.ts     # Manus platform runtime integration
│   │
│   ├── theme-provider.tsx       # Global theme context (light/dark mode)
│   ├── trpc.ts                  # tRPC client configuration
│   └── utils.ts                 # Utility functions (cn - class name merger)
│
├── components/                   # Reusable React components
│   ├── screen-container.tsx     # SafeArea wrapper for all screens
│   ├── haptic-tab.tsx           # Tab button with haptic feedback
│   └── ui/
│       ├── icon-symbol.tsx      # SF Symbols to Material Icons mapper
│       └── themed-view.tsx      # View with auto theme background
│
├── hooks/                        # Custom React hooks
│   ├── use-colors.ts            # Hook to access theme colors
│   ├── use-color-scheme.ts      # Hook to detect light/dark mode
│   └── use-auth.ts              # Auth state hook
│
├── constants/                    # App constants and configurations
│   └── theme.ts                 # Theme color palette export
│
├── assets/                       # Static assets
│   └── images/
│       ├── icon.png             # App icon (512x512)
│       ├── splash-icon.png      # Splash screen icon
│       ├── favicon.png          # Web favicon
│       ├── android-icon-foreground.png  # Android adaptive icon foreground
│       ├── android-icon-background.png  # Android adaptive icon background
│       └── android-icon-monochrome.png  # Android adaptive icon monochrome
│
├── global.css                    # Global Tailwind CSS directives
├── server/                       # Backend server (optional)
│   ├── _core/                   # Server core logic
│   ├── routes/                  # API routes
│   └── README.md                # Backend documentation
│
└── scripts/                      # Build and utility scripts
    ├── load-env.js              # Environment variable loader
    └── generate_qr.mjs          # QR code generator for Expo Go
```

## Key Directories Explained

### `app/` - Expo Router Navigation

The `app/` directory contains all screens and navigation logic using Expo Router (file-based routing).

- **`_layout.tsx`**: Root layout that wraps the entire app with Redux Provider, PersistGate, and ThemeProvider. This is where Redux store is initialized.
- **`login.tsx`**: Login screen component with email/password inputs, form validation, and Redux dispatch for login action.
- **`signup.tsx`**: Signup screen component with email, password, and confirm password fields.
- **`(tabs)/`**: Tab-based navigation group. The parentheses indicate this is a layout group that doesn't appear in the URL.
  - `_layout.tsx`: Configures the bottom tab bar with navigation between screens.
  - `index.tsx`: Home screen showing authenticated user's profile and logout button.

### `lib/redux/` - State Management

Redux Toolkit files for centralized state management:

- **`store.ts`**: Creates and configures the Redux store with Redux Persist for session persistence. Exports `store` and `persistor`.
- **`authSlice.ts`**: Redux slice containing:
  - **State**: `user`, `token`, `loading`, `error`, `isAuthenticated`
  - **Async Thunks**: `loginUser`, `signupUser`, `logoutUser` that call mock services
  - **Reducers**: `clearError`, `setUser`, `restoreSession`
- **`hooks.ts`**: Custom hooks `useAppDispatch` and `useAppSelector` for type-safe Redux usage throughout the app.

### `lib/services/` - API and Mock Services

- **`mockAuthService.ts`**: Mock authentication service that simulates API calls:
  - `mockLoginService()`: Validates email/password against mock user database
  - `mockSignupService()`: Creates new user in mock database with validation
  - `mockLogoutService()`: Simulates logout API call
  - Includes 1-second delay to simulate network latency

### `lib/_core/` - Framework Utilities

- **`theme.ts`**: Builds runtime color palette from `theme.config.js` for use in components
- **`nativewind-pressable.ts`**: Disables Pressable className to prevent NativeWind conflicts
- **`manus-runtime.ts`**: Integrates with Manus platform for cookie injection

### `components/` - Reusable Components

- **`screen-container.tsx`**: Wraps screen content with SafeArea to handle notches, home indicators, and tab bar overlap. Used on every screen.
- **`ui/icon-symbol.tsx`**: Maps SF Symbols (iOS) to Material Icons (Android/Web) for consistent icon display.

### `hooks/` - Custom React Hooks

- **`use-colors.ts`**: Returns current theme's color palette
- **`use-color-scheme.ts`**: Detects and returns light/dark mode
- **`use-auth.ts`**: Auth state hook (optional, Redux hooks preferred)

### `assets/images/` - App Branding

Contains all app icons and images:

- **`icon.png`**: Main app icon (512x512) displayed in app launcher
- **`splash-icon.png`**: Icon shown on splash screen during app load
- **`favicon.png`**: Web favicon
- **`android-icon-*.png`**: Android adaptive icon components (foreground, background, monochrome)

## Data Flow Architecture

### Authentication Flow

```
User Input (Login Screen)
    ↓
Form Validation
    ↓
Dispatch loginUser() async thunk
    ↓
mockLoginService() validates credentials
    ↓
Redux authSlice updates state
    ↓
useAppSelector detects isAuthenticated = true
    ↓
Navigation to Home screen
    ↓
Redux Persist saves session to AsyncStorage
```

### Session Persistence Flow

```
App Launches
    ↓
PersistGate loads persisted state from AsyncStorage
    ↓
Redux store hydrated with user session
    ↓
useAppSelector checks isAuthenticated
    ↓
If true → Show Home screen
If false → Show Login screen
```

## File Naming Conventions

- **Screens**: `lowercase.tsx` (e.g., `login.tsx`, `signup.tsx`)
- **Components**: `PascalCase.tsx` (e.g., `ScreenContainer.tsx`)
- **Hooks**: `use-kebab-case.ts` (e.g., `use-colors.ts`)
- **Slices**: `lowercase-slice.ts` (e.g., `auth-slice.ts`)
- **Services**: `lowercase-service.ts` (e.g., `mock-auth-service.ts`)

## Configuration Files

| File | Purpose |
|------|---------|
| `app.config.ts` | Expo app configuration (name, icons, permissions, plugins) |
| `tailwind.config.js` | Tailwind CSS theme and content paths |
| `theme.config.js` | Single source of truth for color palette |
| `tsconfig.json` | TypeScript compiler options and path aliases |
| `package.json` | Dependencies, scripts, and project metadata |

## Important Notes

1. **Redux Provider**: Wrapped in `app/_layout.tsx` so all screens have access to Redux state
2. **Session Persistence**: Redux Persist automatically saves auth state to AsyncStorage on every change
3. **Mock Service**: Located in `lib/services/` - easily replaceable with real API calls
4. **Theme System**: Colors defined once in `theme.config.js` and used everywhere via Tailwind classes
5. **Navigation**: File-based routing via Expo Router - files in `app/` automatically become routes

## Adding New Features

To add a new screen:
1. Create file in `app/` directory (e.g., `app/profile.tsx`)
2. It automatically becomes a route
3. Use `useRouter()` from `expo-router` for navigation
4. Wrap content in `ScreenContainer` component

To add Redux state:
1. Create new slice in `lib/redux/` (e.g., `userSlice.ts`)
2. Add to store in `lib/redux/store.ts`
3. Use `useAppSelector` and `useAppDispatch` in components

To add a service:
1. Create file in `lib/services/` (e.g., `api-service.ts`)
2. Export functions that return promises
3. Call from Redux async thunks
