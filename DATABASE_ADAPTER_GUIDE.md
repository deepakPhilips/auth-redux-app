# Database Adapter Layer Guide

## Overview

The Database Adapter Layer provides an abstraction for database operations, making it easy to switch between different database implementations (Realm, SQLite, AsyncStorage, etc.) without changing your application code.

## Architecture

```
┌─────────────────────────────────┐
│    Your Components/Hooks         │
└──────────┬──────────────────────┘
           │ useRealmManager()
           ▼
┌─────────────────────────────────┐
│  RealmManager (IRealmManager)    │ ◄── Backward compatible interface
└──────────┬──────────────────────┘
           │ delegates to
           ▼
┌─────────────────────────────────┐
│  Database Adapter Interface      │
└──────────┬──────────────────────┘
           │
    ┌──────┼──────┬──────┬──────────┐
    ▼      ▼      ▼      ▼          ▼
┌────────┐┌────────┐┌──────────┐┌──────────┐
│ Realm  ││SQLite  ││AsyncStor.││  Mock    │
│Adapter ││Adapter ││Adapter   ││Adapter   │
└────────┘└────────┘└──────────┘└──────────┘
```

## Features

- **Plugin Architecture**: Easily add new database implementations
- **Runtime Switching**: Switch databases without restarting the app
- **Backward Compatible**: Existing code using `useRealmManager()` continues to work
- **Type-Safe**: Full TypeScript support with interfaces
- **Testing Ready**: Built-in mock adapter for testing

## Current Implementations

1. **Realm Adapter** - Default Realm database implementation
2. **SQLite Adapter** - SQLite database support (stub, ready for implementation)
3. **AsyncStorage Adapter** - React Native AsyncStorage support (stub)
4. **Mock Adapter** - In-memory mock for testing (fully implemented)

## Usage

### Basic Usage (No Changes Required)

Your existing code continues to work:

```typescript
import { useRealmManager } from "@/lib/realm/realmContext";

export function MyComponent() {
  const realmManager = useRealmManager();

  const saveUser = async () => {
    await realmManager.saveUser({
      id: "user123",
      email: "user@example.com",
      name: "John Doe",
    });
  };

  return <button onPress={saveUser}>Save User</button>;
}
```

### Advanced Usage: Switching Databases

```typescript
import { useSwitchDatabase, useDatabaseType } from "@/lib/realm/realmContext";

export function DatabaseSettings() {
  const switchDB = useSwitchDatabase();
  const { currentType } = useDatabaseType();

  return (
    <View>
      <Text>Current Database: {currentType}</Text>
      <Button
        title="Switch to SQLite"
        onPress={() => switchDB("sqlite")}
      />
      <Button
        title="Switch to AsyncStorage"
        onPress={() => switchDB("asyncstorage")}
      />
      <Button
        title="Switch to Mock"
        onPress={() => switchDB("mock")}
      />
    </View>
  );
}
```

### Initialize with Different Database

```typescript
// In your App.tsx
import { RealmProvider } from "@/lib/realm/realmContext";

export default function App() {
  return (
    <RealmProvider initialDatabaseType="sqlite">
      <YourAppContent />
    </RealmProvider>
  );
}
```

### Available Hooks

```typescript
// Get the current manager
const realmManager = useRealmManager();

// Check if initialized
const isReady = useRealmReady();

// Get initialization error
const error = useRealmError();

// Get full context with database type
const { realmManager, currentDatabaseType, switchDatabase } = useRealm();

// Get database type and switch function
const { currentType, switchDB } = useDatabaseType();

// Get just the switch function
const switchDatabase = useSwitchDatabase();
```

## Creating a New Database Adapter

To add a new database implementation:

### 1. Create a new adapter class

```typescript
import { IDatabaseAdapter } from "./databaseAdapter";

class MyDatabaseAdapter implements IDatabaseAdapter {
  private isInitialized = false;

  async initialize(): Promise<void> {
    this.isInitialized = true;
    console.log("[MyDB Adapter] Initialized");
  }

  async close(): Promise<void> {
    this.isInitialized = false;
    console.log("[MyDB Adapter] Closed");
  }

  private ensureInitialized(): void {
    if (!this.isInitialized) {
      throw new Error("Adapter is not initialized");
    }
  }

  // Implement all methods from IDatabaseAdapter
  async saveUser(user: {
    id: string;
    email: string;
    name: string;
  }): Promise<void> {
    this.ensureInitialized();
    // Your implementation
  }

  async getUser(userId: string): Promise<any> {
    this.ensureInitialized();
    // Your implementation
  }

  // ... implement other methods
}

export default MyDatabaseAdapter;
```

### 2. Register in the factory

Update `databaseAdapter.ts`:

```typescript
createAdapter(type: DatabaseType): IDatabaseAdapter {
  switch (type) {
    case "realm":
      return new RealmDatabaseAdapter();
    case "sqlite":
      return new SQLiteDatabaseAdapter();
    case "asyncstorage":
      return new AsyncStorageDatabaseAdapter();
    case "mydb":  // Add your adapter type
      return new MyDatabaseAdapter();
    case "mock":
      return new MockDatabaseAdapter();
    default:
      throw new Error(`Unsupported database type: ${type}`);
  }
}
```

### 3. Update the DatabaseType union

```typescript
export type DatabaseType =
  | "realm"
  | "sqlite"
  | "asyncstorage"
  | "mydb"
  | "mock";
```

### 4. Now you can use it

```typescript
const switchDB = useSwitchDatabase();
await switchDB("mydb");
```

## API Reference

### IDatabaseAdapter Interface

All adapters must implement this interface:

```typescript
interface IDatabaseAdapter {
  // Initialization
  initialize(): Promise<void>;
  close(): Promise<void>;

  // User operations
  saveUser(user: { id: string; email: string; name: string }): Promise<void>;
  getUser(userId: string): Promise<any>;
  getAllUsers(): Promise<any[]>;
  deleteUser(userId: string): Promise<void>;

  // Auth session operations
  saveAuthSession(session: {
    userId: string;
    token: string;
    email: string;
  }): Promise<void>;
  getActiveSession(): Promise<any>;
  getSessionByUserId(userId: string): Promise<any>;
  deleteSession(sessionId: string): Promise<void>;
  clearAllSessions(): Promise<void>;

  // Offline action operations
  queueOfflineAction(action: {
    actionType: string;
    payload: any;
  }): Promise<void>;
  getPendingActions(): Promise<any[]>;
  markActionAsSynced(actionId: string): Promise<void>;
  markActionAsFailed(actionId: string, error: string): Promise<void>;
  clearSyncedActions(): Promise<void>;

  // Utility operations
  deleteAllData(): Promise<void>;
  getInstanceData(): unknown | null;
}
```

## File Structure

```
lib/realm/
├── databaseAdapter.ts      ◄── Core adapter interface & factory
├── realmManager.ts         ◄── IRealmManager wrapper (backward compatible)
├── realmContext.tsx        ◄── React context & hooks
├── realmContext.tsx        ◄── Original Realm context
└── schemas.ts              ◄── Existing schemas
```

## Migration Guide

### If you have existing Realm code:

No changes needed! The adapter layer is backward compatible. Your existing code will continue to work:

```typescript
// This still works exactly as before
const realmManager = useRealmManager();
await realmManager.saveUser(user);
```

### If you want to add a new database:

1. Create a new adapter class implementing `IDatabaseAdapter`
2. Register it in the factory
3. Update the `DatabaseType` union
4. Use `useSwitchDatabase()` to switch at runtime

## Testing with Mock Adapter

```typescript
import { RealmProvider } from "@/lib/realm/realmContext";

describe("MyComponent", () => {
  it("should save user", async () => {
    <RealmProvider initialDatabaseType="mock">
      <MyComponent />
    </RealmProvider>

    // Mock adapter stores data in memory for testing
    // You can also call getDatabaseAdapter().getInstanceData() to inspect stored data
  });
});
```

## Best Practices

1. **Always use hooks** for database access - never import manager directly
2. **Handle initialization errors** - use `useRealmError()` hook
3. **Check ready state** - use `useRealmReady()` before operations
4. **Use TypeScript** - leverage the interface definitions
5. **Implement all methods** when creating new adapters
6. **Add logging** to your adapters for debugging
7. **Test thoroughly** using the mock adapter

## Future Enhancements

Potential improvements to the adapter layer:

- [ ] Migrations between databases
- [ ] Adapter performance monitoring
- [ ] Automatic fallback adapters
- [ ] Adapter plugins system
- [ ] Sync between multiple databases
- [ ] Adapter-specific configurations
- [ ] Data export/import utilities

## Troubleshooting

**"Adapter is not initialized"**

- Make sure your component is wrapped with `<RealmProvider>`
- Check that you're calling `await manager.initialize()` if using adapter directly

**Database switching fails**

- Ensure all pending operations are complete before switching
- Check adapter logs for specific errors
- Make sure the new adapter type is registered in the factory

**Type errors with new adapter**

- Make sure your adapter implements all methods from `IDatabaseAdapter`
- Check TypeScript types match the interface

## Support

For issues or questions about the adapter layer:

1. Check this guide for common patterns
2. Review the mock adapter implementation as an example
3. Ensure your adapter implements the `IDatabaseAdapter` interface
4. Add console logs to debug adapter behavior
