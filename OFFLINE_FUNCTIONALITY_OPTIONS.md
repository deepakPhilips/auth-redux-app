# Offline Functionality Options for React Native Auth App

## Overview

Offline functionality allows your app to work without internet connectivity and sync data when connection is restored. Here are all available options with pros, cons, and recommendations.

---

## Option 1: AsyncStorage Only (Current Setup)

### What It Is
Your app already uses Redux Persist with AsyncStorage. This is the simplest offline solution.

### How It Works
```
User logs in → Redux state saved to AsyncStorage → App can read from AsyncStorage offline
```

### Pros
- ✅ Already implemented in your app
- ✅ Zero additional setup
- ✅ Works for authentication state
- ✅ Fast and lightweight
- ✅ No external dependencies

### Cons
- ❌ Limited to ~10MB storage (varies by device)
- ❌ No automatic sync when online
- ❌ No conflict resolution
- ❌ Can't store complex relational data
- ❌ No encryption (security risk for sensitive data)
- ❌ Only works for state, not API responses

### Best For
- Authentication tokens and user profile
- Simple app state
- Non-critical data

### Implementation Complexity
**Very Easy** - Already done!

### Code Example
```typescript
// Already working in your app
const persistConfig = {
  key: "root",
  storage: AsyncStorage,
  whitelist: ["auth"],
};
```

---

## Option 2: MMKV (Faster AsyncStorage Alternative)

### What It Is
A faster, more reliable key-value storage library. Drop-in replacement for AsyncStorage.

### How It Works
```
User data → MMKV storage (faster than AsyncStorage) → Offline access
```

### Pros
- ✅ 10-100x faster than AsyncStorage
- ✅ Supports larger data (up to device storage limit)
- ✅ Better performance on older devices
- ✅ Encrypted storage available
- ✅ Drop-in replacement for AsyncStorage

### Cons
- ❌ Requires native module installation
- ❌ No automatic sync
- ❌ Still limited to single device
- ❌ No conflict resolution

### Best For
- Apps with large amounts of local data
- Performance-critical offline features
- Sensitive data requiring encryption

### Implementation Complexity
**Easy** - Replace AsyncStorage with MMKV

### Code Example
```typescript
import { MMKV } from "react-native-mmkv";

const storage = new MMKV();

const persistConfig = {
  key: "root",
  storage: {
    setItem: (key, value) => {
      storage.set(key, value);
      return Promise.resolve();
    },
    getItem: (key) => {
      const value = storage.getString(key);
      return Promise.resolve(value);
    },
    removeItem: (key) => {
      storage.delete(key);
      return Promise.resolve();
    },
  },
  whitelist: ["auth"],
};
```

---

## Option 3: SQLite Database

### What It Is
A full relational database that runs locally on the device.

### How It Works
```
User data → SQLite database → Complex queries offline → Sync when online
```

### Pros
- ✅ Full relational database capabilities
- ✅ Complex queries and relationships
- ✅ Unlimited storage (device dependent)
- ✅ Transactions and ACID compliance
- ✅ Better for structured data
- ✅ Can store user-generated content

### Cons
- ❌ Requires native module installation
- ❌ More complex setup
- ❌ Manual sync logic needed
- ❌ Larger app bundle size
- ❌ Learning curve for SQL

### Best For
- Apps with complex data relationships
- Large amounts of structured data
- Apps that need offline CRUD operations
- Social apps, note-taking apps, productivity apps

### Implementation Complexity
**Medium** - Requires database schema and sync logic

### Popular Libraries
- `expo-sqlite` (built-in for Expo)
- `react-native-sqlite-storage`
- `watermelondb` (ORM layer on top)

### Code Example
```typescript
import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabase("auth-app.db");

// Create table
db.transaction((tx) => {
  tx.executeSql(
    "CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT, name TEXT, token TEXT)"
  );
});

// Save user offline
const saveUserOffline = (user) => {
  db.transaction((tx) => {
    tx.executeSql(
      "INSERT INTO users (id, email, name, token) VALUES (?, ?, ?, ?)",
      [user.id, user.email, user.name, user.token]
    );
  });
};

// Read user offline
const getUserOffline = (userId) => {
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM users WHERE id = ?",
      [userId],
      (_, { rows }) => {
        console.log(rows._array[0]);
      }
    );
  });
};
```

---

## Option 4: WatermelonDB (SQLite ORM)

### What It Is
An ORM (Object-Relational Mapping) layer on top of SQLite, designed for React Native.

### How It Works
```
User data → WatermelonDB (ORM) → SQLite → Offline access + easy sync
```

### Pros
- ✅ Easier than raw SQLite (ORM abstraction)
- ✅ Built-in sync capabilities
- ✅ Reactive queries (auto-update when data changes)
- ✅ Relationships and associations
- ✅ Better performance than raw SQLite
- ✅ Designed for React Native

### Cons
- ❌ Larger learning curve
- ❌ More complex setup
- ❌ Heavier bundle size
- ❌ Requires schema definition
- ❌ Overkill for simple apps

### Best For
- Complex apps with relationships
- Apps needing real-time sync
- Large datasets
- Production apps with offline-first architecture

### Implementation Complexity
**Hard** - Requires schema, models, and sync logic

### Code Example
```typescript
import { Database } from "@nozbe/watermelondb";
import SQLiteAdapter from "@nozbe/watermelondb/adapters/sqlite";
import { useLiveQuery } from "@nozbe/watermelondb/react";

// Define schema
const schema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: "users",
      columns: [
        { name: "email", type: "string" },
        { name: "name", type: "string" },
        { name: "token", type: "string" },
        { name: "synced_at", type: "number" },
      ],
    }),
  ],
});

// Initialize database
const adapter = new SQLiteAdapter({ schema });
const database = new Database({ adapter });

// Use in component
const User = () => {
  const users = useLiveQuery(() => database.collections.get("users").query());
  return <Text>{users?.[0]?.email}</Text>;
};
```

---

## Option 5: Realm Database

### What It Is
A mobile database optimized for React Native with built-in sync capabilities.

### How It Works
```
User data → Realm → Offline storage → Automatic sync to server
```

### Pros
- ✅ Built-in cloud sync (Realm Cloud)
- ✅ Real-time collaboration
- ✅ Automatic conflict resolution
- ✅ Excellent performance
- ✅ Easy to use API
- ✅ Supports complex queries

### Cons
- ❌ Proprietary (not open-source)
- ❌ Cloud sync requires Realm Cloud subscription
- ❌ Larger bundle size
- ❌ Vendor lock-in

### Best For
- Apps needing real-time collaboration
- Apps with multiple users editing same data
- Enterprise apps
- Apps needing automatic sync

### Implementation Complexity
**Medium** - Good documentation and easy API

### Code Example
```typescript
import Realm from "realm";

// Define schema
const UserSchema = {
  name: "User",
  properties: {
    _id: "objectId",
    email: "string",
    name: "string",
    token: "string",
  },
  primaryKey: "_id",
};

// Open realm
const realm = new Realm({ schema: [UserSchema] });

// Save user
const saveUser = (user) => {
  realm.write(() => {
    realm.create("User", user);
  });
};

// Query users
const users = realm.objects("User");
```

---

## Option 6: TanStack Query (React Query) with Cache

### What It Is
A data fetching library with built-in caching and offline support.

### How It Works
```
API request → TanStack Query cache → Offline access from cache → Auto-refetch when online
```

### Pros
- ✅ Already popular in React ecosystem
- ✅ Automatic caching
- ✅ Stale-while-revalidate pattern
- ✅ Background refetching
- ✅ Minimal setup
- ✅ Works with existing API

### Cons
- ❌ Cache only (not persistent storage)
- ❌ Data lost on app restart
- ❌ Limited to API responses
- ❌ No automatic sync to server

### Best For
- Apps with frequent API calls
- Caching API responses
- Reducing network requests
- Simple offline experience

### Implementation Complexity
**Easy** - Already included in your project

### Code Example
```typescript
import { useQuery } from "@tanstack/react-query";

const useUserData = (userId) => {
  return useQuery({
    queryKey: ["user", userId],
    queryFn: async () => {
      const response = await fetch(`/api/users/${userId}`);
      return response.json();
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 30, // 30 minutes (cache time)
    retry: 3, // Retry failed requests
    networkMode: "always", // Try to fetch even offline
  });
};
```

---

## Option 7: Combine Redux Persist + Network Detection

### What It Is
Enhance your current setup with network detection and smart sync logic.

### How It Works
```
User action → Check network → If online: API call, If offline: Queue action
When online → Process queued actions → Sync with server
```

### Pros
- ✅ Builds on existing Redux setup
- ✅ Minimal additional dependencies
- ✅ Full control over sync logic
- ✅ Works with current architecture
- ✅ Flexible and customizable

### Cons
- ❌ Manual sync logic needed
- ❌ Conflict resolution needed
- ❌ More code to maintain
- ❌ Need to handle edge cases

### Best For
- Apps with simple offline needs
- Apps with custom sync requirements
- Apps wanting to stay lightweight

### Implementation Complexity
**Medium** - Requires network detection and queue management

### Code Example
```typescript
import NetInfo from "@react-native-community/netinfo";

// Network detection
const useNetworkStatus = () => {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsOnline(state.isConnected);
    });
    return unsubscribe;
  }, []);

  return isOnline;
};

// Action queue
const actionQueue = [];

const dispatch = (action) => {
  if (isOnline) {
    // Send to server immediately
    apiCall(action);
  } else {
    // Queue for later
    actionQueue.push(action);
  }
};

// Sync when online
useEffect(() => {
  if (isOnline && actionQueue.length > 0) {
    actionQueue.forEach((action) => apiCall(action));
    actionQueue.length = 0;
  }
}, [isOnline]);
```

---

## Option 8: Firestore with Offline Support

### What It Is
Google's cloud database with built-in offline support and real-time sync.

### How It Works
```
User data → Firestore SDK → Local cache → Offline access → Auto-sync when online
```

### Pros
- ✅ Real-time database
- ✅ Built-in offline support
- ✅ Automatic sync
- ✅ Real-time collaboration
- ✅ Scalable backend
- ✅ Security rules

### Cons
- ❌ Requires Firebase setup
- ❌ Cloud costs
- ❌ Vendor lock-in
- ❌ Requires authentication
- ❌ Learning curve

### Best For
- Apps with real-time features
- Collaborative apps
- Apps with multiple users
- Production apps with backend

### Implementation Complexity
**Medium** - Firebase setup required

### Code Example
```typescript
import { initializeApp } from "firebase/app";
import { getFirestore, enableIndexedDbPersistence } from "firebase/firestore";

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);

// Enable offline persistence
enableIndexedDbPersistence(db);

// Offline-first queries work automatically
const q = query(collection(db, "users"), where("email", "==", "user@example.com"));
const snapshot = await getDocs(q); // Works offline with cached data
```

---

## Comparison Table

| Option | Complexity | Storage | Sync | Cost | Best For |
|--------|-----------|---------|------|------|----------|
| **AsyncStorage** | Very Easy | ~10MB | Manual | Free | Simple state |
| **MMKV** | Easy | Large | Manual | Free | Performance |
| **SQLite** | Medium | Unlimited | Manual | Free | Structured data |
| **WatermelonDB** | Hard | Unlimited | Built-in | Free | Complex apps |
| **Realm** | Medium | Unlimited | Built-in | Paid | Real-time sync |
| **TanStack Query** | Easy | Limited | Manual | Free | API caching |
| **Redux + Network** | Medium | Varies | Manual | Free | Custom logic |
| **Firestore** | Medium | Unlimited | Built-in | Paid | Real-time collab |

---

## Recommendations for Your App

### Scenario 1: Simple Offline Support (Recommended for MVP)

**Use: AsyncStorage + Network Detection**

```
Current setup + network awareness
```

**Why:**
- Already implemented
- Minimal additional code
- Sufficient for authentication
- No external dependencies

**Implementation:**
1. Add network detection
2. Show offline indicator
3. Queue login attempts when offline
4. Sync when online

---

### Scenario 2: Offline User Data Storage

**Use: SQLite + Redux Persist**

```
Authentication → Redux Persist
User data → SQLite
```

**Why:**
- Structured data support
- Larger storage capacity
- Better for complex data
- Good performance

**Implementation:**
1. Keep Redux Persist for auth
2. Add SQLite for user data
3. Implement sync logic
4. Handle conflicts

---

### Scenario 3: Production App with Real-Time Features

**Use: WatermelonDB or Firestore**

```
Full offline-first architecture
```

**Why:**
- Built-in sync
- Real-time capabilities
- Scalable
- Production-ready

**Implementation:**
1. Migrate to WatermelonDB or Firestore
2. Define schemas/models
3. Implement sync logic
4. Add real-time listeners

---

### Scenario 4: Enterprise App with Collaboration

**Use: Realm or Firestore**

```
Multi-user real-time sync
```

**Why:**
- Automatic conflict resolution
- Real-time collaboration
- Enterprise features
- Scalable

**Implementation:**
1. Set up Realm Cloud or Firebase
2. Define data models
3. Implement permissions
4. Add real-time listeners

---

## My Recommendation for Your Current App

### Phase 1: Quick Win (1-2 hours)
**Add network detection to current setup:**
- Detect when offline
- Show offline indicator
- Queue login attempts
- Sync when online

### Phase 2: Enhanced Storage (4-6 hours)
**Add SQLite for user data:**
- Store user profiles offline
- Cache API responses
- Implement basic sync

### Phase 3: Production Ready (2-3 days)
**Migrate to WatermelonDB:**
- Full offline-first architecture
- Real-time sync
- Conflict resolution
- Scalable for future features

---

## Quick Start: Add Network Detection (Phase 1)

Install dependency:
```bash
npm install @react-native-community/netinfo
```

Create hook:
```typescript
// hooks/use-network-status.ts
import { useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";

export const useNetworkStatus = () => {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsOnline(state.isConnected ?? true);
    });
    return unsubscribe;
  }, []);

  return isOnline;
};
```

Use in component:
```typescript
const { isOnline } = useAppSelector((state) => state.auth);
const isConnected = useNetworkStatus();

return (
  <>
    {!isConnected && (
      <View className="bg-warning p-2">
        <Text className="text-white text-center">
          You are offline. Some features may not work.
        </Text>
      </View>
    )}
    {/* Rest of UI */}
  </>
);
```

---

## Summary

| Need | Recommendation |
|------|-----------------|
| Quick offline support | AsyncStorage + Network Detection |
| Structured offline data | SQLite |
| Complex app with sync | WatermelonDB |
| Real-time collaboration | Firestore or Realm |
| Maximum performance | MMKV |
| Minimal changes | Redux Persist (current) |

**Start with Phase 1 (network detection) to add offline awareness without major changes. Upgrade to Phase 2 or 3 as your app grows.**
