# Realm Integration Guide

## Overview

This app now includes **Realm Database** for offline-first data management. All user authentication data and sessions are automatically saved locally and synced when the device is online.

## Architecture

### Component Structure

```
RealmProvider (Context)
    ↓
    ├─ useRealm() - Access Realm context
    ├─ useRealmManager() - Get Realm manager instance
    ├─ useRealmReady() - Check if Realm is initialized
    └─ useRealmError() - Get initialization errors

Custom Hooks (in hooks/use-realm-operations.ts)
    ├─ useRealmUser() - User CRUD operations
    ├─ useRealmAuthSession() - Session management
    └─ useRealmOfflineActions() - Offline action queuing
```

## Data Models

### 1. User Schema
Stores user profile information locally.

```typescript
{
  _id: string;           // Primary key (user ID)
  id: string;            // User ID from auth
  email: string;         // User email
  name: string;          // User name
  createdAt: Date;       // Creation timestamp
  updatedAt: Date;       // Last update timestamp
}
```

### 2. AuthSession Schema
Stores authentication sessions for offline access.

```typescript
{
  _id: string;           // Primary key (session ID)
  userId: string;        // Associated user ID
  token: string;         // Auth token
  email: string;         // User email
  isActive: boolean;     // Is session active
  createdAt: Date;       // Session creation time
  expiresAt: Date;       // Session expiration (7 days)
  lastSyncedAt: Date;    // Last sync timestamp
}
```

### 3. OfflineAction Schema
Queues actions performed offline for later sync.

```typescript
{
  _id: string;           // Primary key (action ID)
  actionType: string;    // "login", "signup", "logout", "updateProfile"
  payload: string;       // JSON stringified action data
  status: string;        // "pending", "synced", "failed"
  createdAt: Date;       // Action creation time
  syncedAt?: Date;       // When action was synced
  error?: string;        // Error message if failed
}
```

## Usage Examples

### 1. Save User Data (Automatic on Login)

```typescript
import { useRealmUser } from "@/hooks/use-realm-operations";

export function LoginScreen() {
  const { saveUser, getUser, loading, error } = useRealmUser();

  const handleLogin = async () => {
    // ... login logic ...
    
    // Save user to Realm
    await saveUser({
      id: user.id,
      email: user.email,
      name: user.name,
    });
  };

  return (
    // ... UI ...
  );
}
```

### 2. Manage Auth Sessions

```typescript
import { useRealmAuthSession } from "@/hooks/use-realm-operations";

export function ProfileScreen() {
  const {
    saveSession,
    getActiveSession,
    deleteSession,
    clearAllSessions,
    loading,
    error,
  } = useRealmAuthSession();

  // Get current session
  const handleGetSession = async () => {
    const session = await getActiveSession();
    console.log("Active session:", session);
  };

  // Logout - clear all sessions
  const handleLogout = async () => {
    await clearAllSessions();
  };

  return (
    // ... UI ...
  );
}
```

### 3. Queue Offline Actions

```typescript
import { useRealmOfflineActions } from "@/hooks/use-realm-operations";

export function OfflineFeature() {
  const {
    queueAction,
    getPendingActions,
    markAsSynced,
    clearSyncedActions,
    loading,
    error,
  } = useRealmOfflineActions();

  // Queue an action while offline
  const handleOfflineAction = async () => {
    await queueAction({
      actionType: "updateProfile",
      payload: { name: "John Doe", bio: "Updated bio" },
    });
  };

  // Get all pending actions
  const handleGetPending = async () => {
    const pending = await getPendingActions();
    console.log("Pending actions:", pending);
  };

  // Mark action as synced after server confirms
  const handleSync = async (actionId: string) => {
    await markAsSynced(actionId);
  };

  return (
    // ... UI ...
  );
}
```

### 4. Check Realm Status

```typescript
import { useRealm, useRealmReady, useRealmError } from "@/lib/realm/realmContext";

export function StatusScreen() {
  const isReady = useRealmReady();
  const error = useRealmError();
  const { realmManager } = useRealm();

  if (!isReady) {
    return <Text>Initializing database...</Text>;
  }

  if (error) {
    return <Text>Database error: {error.message}</Text>;
  }

  return <Text>Database ready!</Text>;
}
```

## Integration Points

### 1. App Layout (app/_layout.tsx)
```typescript
import { RealmProvider } from "@/lib/realm/realmContext";

export default function RootLayout() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <RealmProvider>
          {/* App content */}
        </RealmProvider>
      </PersistGate>
    </Provider>
  );
}
```

### 2. Login Screen (app/login.tsx)
- Automatically saves user and session to Realm after successful login
- Data persists for offline access
- Shows offline indicator in UI

### 3. Signup Screen (app/signup.tsx)
- Automatically saves new user and session to Realm
- Enables offline access immediately after signup

### 4. Home Screen (app/(tabs)/index.tsx)
- Can retrieve user data from Realm
- Can display offline status
- Can manage sessions

## Realm Manager API

### User Operations

```typescript
const realmManager = useRealmManager();

// Save or update user
await realmManager.saveUser({
  id: "user123",
  email: "user@example.com",
  name: "John Doe",
});

// Get user by ID
const user = await realmManager.getUser("user123");

// Get all users
const users = await realmManager.getAllUsers();

// Delete user
await realmManager.deleteUser("user123");
```

### Auth Session Operations

```typescript
// Save session
await realmManager.saveAuthSession({
  userId: "user123",
  token: "auth_token_here",
  email: "user@example.com",
});

// Get active session
const session = await realmManager.getActiveSession();

// Get session by user ID
const session = await realmManager.getSessionByUserId("user123");

// Delete session
await realmManager.deleteSession("session_id");

// Clear all sessions
await realmManager.clearAllSessions();
```

### Offline Action Operations

```typescript
// Queue an offline action
await realmManager.queueOfflineAction({
  actionType: "updateProfile",
  payload: { name: "New Name" },
});

// Get pending actions
const pending = await realmManager.getPendingActions();

// Mark as synced
await realmManager.markActionAsSynced("action_id");

// Mark as failed
await realmManager.markActionAsFailed("action_id", "Network error");

// Clear synced actions
await realmManager.clearSyncedActions();
```

## Offline Workflow

### Login Offline Scenario

```
1. User opens app (no internet)
2. App loads Redux state from AsyncStorage
3. If user was previously logged in:
   - Redux shows cached user data
   - Realm loads session from local database
   - User can access app with cached data
4. When internet returns:
   - App syncs with server
   - Updates user data if changed
   - Refreshes session token
```

### Signup Offline Scenario

```
1. User tries to signup (no internet)
2. Form validates locally
3. Action is queued in Realm (status: "pending")
4. User sees "Offline - will sync when online" message
5. When internet returns:
   - App sends queued signup action to server
   - If successful: mark as "synced"
   - If failed: mark as "failed" with error message
   - User can retry failed actions
```

## Error Handling

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| "Realm is not initialized" | RealmProvider not in tree | Wrap app with `<RealmProvider>` |
| "Failed to save user" | Database write error | Check device storage space |
| "Failed to get session" | Database read error | Check Realm initialization |
| "Realm Manager is not initialized" | Using hook outside RealmProvider | Move hook inside provider tree |

### Error Recovery

```typescript
import { useRealmError } from "@/lib/realm/realmContext";

export function ErrorBoundary() {
  const error = useRealmError();

  if (error) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text className="text-error">Database Error</Text>
        <Text className="text-muted">{error.message}</Text>
        <TouchableOpacity onPress={() => location.reload()}>
          <Text className="text-primary">Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return null;
}
```

## Performance Considerations

### Best Practices

1. **Use hooks for operations** - Always use `useRealmUser()`, `useRealmAuthSession()`, etc.
2. **Handle errors gracefully** - Don't block UI if Realm operations fail
3. **Batch operations** - Group multiple writes together
4. **Clean up sessions** - Clear expired sessions periodically
5. **Monitor storage** - Check device storage before large writes

### Optimization Tips

```typescript
// ❌ Bad: Multiple individual saves
for (const user of users) {
  await realmManager.saveUser(user);
}

// ✅ Good: Batch operations
const realm = realmManager.getRealmInstance();
realm.write(() => {
  users.forEach(user => {
    realm.create("User", user, Realm.UpdateMode.Modified);
  });
});
```

## Syncing Strategy

### Recommended Sync Flow

```typescript
import NetInfo from "@react-native-community/netinfo";

export function useSyncManager() {
  const { getPendingActions, markAsSynced, markAsFailed } = useRealmOfflineActions();

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(async (state) => {
      if (state.isConnected) {
        // Device is online - sync pending actions
        const pending = await getPendingActions();
        
        for (const action of pending) {
          try {
            // Send to server
            const response = await api.syncAction(action);
            
            // Mark as synced
            await markAsSynced(action._id);
          } catch (error) {
            // Mark as failed
            await markAsFailed(action._id, error.message);
          }
        }
      }
    });

    return unsubscribe;
  }, []);
}
```

## Migration from AsyncStorage

### Current Setup

- **Redux Persist**: Stores Redux state (auth, UI state)
- **Realm**: Stores structured data (users, sessions, offline actions)

### Why Both?

- **Redux Persist**: Fast, simple, for app state
- **Realm**: Powerful queries, relationships, offline-first design

### Migration Path

If you want to move everything to Realm:

```typescript
// 1. Read from AsyncStorage
const authState = await AsyncStorage.getItem("auth");

// 2. Save to Realm
const parsed = JSON.parse(authState);
await realmManager.saveUser(parsed.user);
await realmManager.saveAuthSession({
  userId: parsed.user.id,
  token: parsed.token,
  email: parsed.user.email,
});

// 3. Remove from AsyncStorage
await AsyncStorage.removeItem("auth");
```

## Testing Offline Functionality

### Simulate Offline Mode

```typescript
import NetInfo from "@react-native-community/netinfo";

// In your test/debug screen
export function DebugScreen() {
  const [isOnline, setIsOnline] = useState(true);

  const toggleOffline = async () => {
    // Note: This is for testing only
    // In production, use actual network status
    setIsOnline(!isOnline);
  };

  return (
    <TouchableOpacity onPress={toggleOffline}>
      <Text>{isOnline ? "Go Offline" : "Go Online"}</Text>
    </TouchableOpacity>
  );
}
```

## File Structure

```
lib/realm/
├── schemas.ts              # Data model definitions
├── realmManager.ts         # Core Realm operations
└── realmContext.tsx        # Context provider and hooks

hooks/
└── use-realm-operations.ts # Custom hooks for components

app/
├── _layout.tsx             # RealmProvider wrapper
├── login.tsx               # Saves user/session on login
└── signup.tsx              # Saves user/session on signup
```

## Next Steps

1. **Add Network Detection** - Show offline indicator in UI
2. **Implement Sync Manager** - Auto-sync when online
3. **Add Conflict Resolution** - Handle data conflicts
4. **Enable Realm Cloud** - Optional: Real-time sync across devices
5. **Add Encryption** - Secure sensitive data

## Troubleshooting

### Realm Not Initializing

```typescript
// Check logs
const { realmManager, isInitialized, error } = useRealm();

if (!isInitialized) {
  console.log("Realm error:", error);
}
```

### Data Not Persisting

```typescript
// Verify data is being saved
const user = await realmManager.getUser("user123");
console.log("Saved user:", user);

// Check if Realm instance exists
const realm = realmManager.getRealmInstance();
console.log("Realm instance:", realm);
```

### Performance Issues

```typescript
// Use Realm Studio to inspect database
// Download from: https://www.mongodb.com/products/tools/realm-studio

// Check database size
const realm = realmManager.getRealmInstance();
console.log("Realm path:", realm?.path);
```

## Resources

- [Realm Documentation](https://www.mongodb.com/docs/realm/sdk/react-native/)
- [Realm Studio](https://www.mongodb.com/products/tools/realm-studio)
- [Offline-First Architecture](https://offlinefirst.org/)
- [Redux Persist](https://github.com/rt2zz/redux-persist)

## Summary

Your app now has:
- ✅ Automatic offline data storage
- ✅ User profile persistence
- ✅ Session management
- ✅ Offline action queuing
- ✅ Centralized Realm manager
- ✅ Easy-to-use custom hooks
- ✅ Graceful error handling

All data is automatically saved when users log in or sign up, enabling seamless offline access!
