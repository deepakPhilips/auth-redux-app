/**
 * Database Adapter Interface
 * Abstract layer for database operations
 * Allows easy switching between different database implementations (Realm, SQLite, AsyncStorage, etc.)
 */

/**
 * Core database adapter interface
 * All database implementations must implement this interface
 */
export interface IDatabaseAdapter {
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

/**
 * Supported database types
 */
export type DatabaseType = "realm" | "sqlite" | "asyncstorage" | "mock";

/**
 * Database adapter factory
 * Creates and manages database adapter instances
 */
class DatabaseAdapterFactory {
  private static instance: DatabaseAdapterFactory;
  private currentAdapter: IDatabaseAdapter | null = null;
  private currentType: DatabaseType = "realm";

  private constructor() {}

  static getInstance(): DatabaseAdapterFactory {
    if (!DatabaseAdapterFactory.instance) {
      DatabaseAdapterFactory.instance = new DatabaseAdapterFactory();
    }
    return DatabaseAdapterFactory.instance;
  }

  /**
   * Create a database adapter based on type
   */
  createAdapter(type: DatabaseType): IDatabaseAdapter {
    switch (type) {
      case "realm":
        return new RealmDatabaseAdapter();
      case "sqlite":
        return new SQLiteDatabaseAdapter();
      case "asyncstorage":
        return new AsyncStorageDatabaseAdapter();
      case "mock":
        return new MockDatabaseAdapter();
      default:
        throw new Error(`Unsupported database type: ${type}`);
    }
  }

  /**
   * Set the current database adapter
   */
  setAdapter(type: DatabaseType): IDatabaseAdapter {
    this.currentType = type;
    this.currentAdapter = this.createAdapter(type);
    return this.currentAdapter;
  }

  /**
   * Get the current database adapter
   */
  getAdapter(): IDatabaseAdapter {
    if (!this.currentAdapter) {
      this.currentAdapter = this.createAdapter(this.currentType);
    }
    return this.currentAdapter;
  }

  /**
   * Get the current database type
   */
  getCurrentType(): DatabaseType {
    return this.currentType;
  }

  /**
   * Switch database type at runtime
   */
  async switchDatabase(newType: DatabaseType): Promise<void> {
    if (this.currentAdapter) {
      await this.currentAdapter.close();
    }
    this.setAdapter(newType);
    await this.currentAdapter!.initialize();
  }
}

/**
 * Realm Database Adapter Implementation
 */
class RealmDatabaseAdapter implements IDatabaseAdapter {
  private isInitialized = false;

  async initialize(): Promise<void> {
    this.isInitialized = true;
    console.log("[Realm Adapter] Initialized");
  }

  async close(): Promise<void> {
    this.isInitialized = false;
    console.log("[Realm Adapter] Closed");
  }

  private ensureInitialized(): void {
    if (!this.isInitialized) {
      throw new Error(
        "Realm adapter is not initialized. Call initialize() first.",
      );
    }
  }

  // ==================== USER OPERATIONS ====================

  async saveUser(user: {
    id: string;
    email: string;
    name: string;
  }): Promise<void> {
    this.ensureInitialized();
    console.log("[Realm Adapter] Saving user:", user);
  }

  async getUser(userId: string): Promise<any> {
    this.ensureInitialized();
    console.log("[Realm Adapter] Getting user:", userId);
    return null;
  }

  async getAllUsers(): Promise<any[]> {
    this.ensureInitialized();
    console.log("[Realm Adapter] Getting all users");
    return [];
  }

  async deleteUser(userId: string): Promise<void> {
    this.ensureInitialized();
    console.log("[Realm Adapter] Deleting user:", userId);
  }

  // ==================== AUTH SESSION OPERATIONS ====================

  async saveAuthSession(session: {
    userId: string;
    token: string;
    email: string;
  }): Promise<void> {
    this.ensureInitialized();
    console.log("[Realm Adapter] Saving auth session:", session.userId);
  }

  async getActiveSession(): Promise<any> {
    this.ensureInitialized();
    console.log("[Realm Adapter] Getting active session");
    return null;
  }

  async getSessionByUserId(userId: string): Promise<any> {
    this.ensureInitialized();
    console.log("[Realm Adapter] Getting session by user ID:", userId);
    return null;
  }

  async deleteSession(sessionId: string): Promise<void> {
    this.ensureInitialized();
    console.log("[Realm Adapter] Deleting session:", sessionId);
  }

  async clearAllSessions(): Promise<void> {
    this.ensureInitialized();
    console.log("[Realm Adapter] Clearing all sessions");
  }

  // ==================== OFFLINE ACTION OPERATIONS ====================

  async queueOfflineAction(action: {
    actionType: string;
    payload: any;
  }): Promise<void> {
    this.ensureInitialized();
    console.log("[Realm Adapter] Queuing offline action:", action.actionType);
  }

  async getPendingActions(): Promise<any[]> {
    this.ensureInitialized();
    console.log("[Realm Adapter] Getting pending actions");
    return [];
  }

  async markActionAsSynced(actionId: string): Promise<void> {
    this.ensureInitialized();
    console.log("[Realm Adapter] Marking action as synced:", actionId);
  }

  async markActionAsFailed(actionId: string, error: string): Promise<void> {
    this.ensureInitialized();
    console.log("[Realm Adapter] Marking action as failed:", actionId, error);
  }

  async clearSyncedActions(): Promise<void> {
    this.ensureInitialized();
    console.log("[Realm Adapter] Clearing synced actions");
  }

  // ==================== UTILITY OPERATIONS ====================

  async deleteAllData(): Promise<void> {
    this.ensureInitialized();
    console.log("[Realm Adapter] Deleting all data");
  }

  getInstanceData(): unknown | null {
    return null;
  }
}

/**
 * SQLite Database Adapter Implementation
 */
class SQLiteDatabaseAdapter implements IDatabaseAdapter {
  private isInitialized = false;

  async initialize(): Promise<void> {
    this.isInitialized = true;
    console.log("[SQLite Adapter] Initialized");
  }

  async close(): Promise<void> {
    this.isInitialized = false;
    console.log("[SQLite Adapter] Closed");
  }

  private ensureInitialized(): void {
    if (!this.isInitialized) {
      throw new Error(
        "SQLite adapter is not initialized. Call initialize() first.",
      );
    }
  }

  // ==================== USER OPERATIONS ====================

  async saveUser(user: {
    id: string;
    email: string;
    name: string;
  }): Promise<void> {
    this.ensureInitialized();
    console.log("[SQLite Adapter] Saving user:", user);
  }

  async getUser(userId: string): Promise<any> {
    this.ensureInitialized();
    console.log("[SQLite Adapter] Getting user:", userId);
    return null;
  }

  async getAllUsers(): Promise<any[]> {
    this.ensureInitialized();
    console.log("[SQLite Adapter] Getting all users");
    return [];
  }

  async deleteUser(userId: string): Promise<void> {
    this.ensureInitialized();
    console.log("[SQLite Adapter] Deleting user:", userId);
  }

  // ==================== AUTH SESSION OPERATIONS ====================

  async saveAuthSession(session: {
    userId: string;
    token: string;
    email: string;
  }): Promise<void> {
    this.ensureInitialized();
    console.log("[SQLite Adapter] Saving auth session:", session.userId);
  }

  async getActiveSession(): Promise<any> {
    this.ensureInitialized();
    console.log("[SQLite Adapter] Getting active session");
    return null;
  }

  async getSessionByUserId(userId: string): Promise<any> {
    this.ensureInitialized();
    console.log("[SQLite Adapter] Getting session by user ID:", userId);
    return null;
  }

  async deleteSession(sessionId: string): Promise<void> {
    this.ensureInitialized();
    console.log("[SQLite Adapter] Deleting session:", sessionId);
  }

  async clearAllSessions(): Promise<void> {
    this.ensureInitialized();
    console.log("[SQLite Adapter] Clearing all sessions");
  }

  // ==================== OFFLINE ACTION OPERATIONS ====================

  async queueOfflineAction(action: {
    actionType: string;
    payload: any;
  }): Promise<void> {
    this.ensureInitialized();
    console.log("[SQLite Adapter] Queuing offline action:", action.actionType);
  }

  async getPendingActions(): Promise<any[]> {
    this.ensureInitialized();
    console.log("[SQLite Adapter] Getting pending actions");
    return [];
  }

  async markActionAsSynced(actionId: string): Promise<void> {
    this.ensureInitialized();
    console.log("[SQLite Adapter] Marking action as synced:", actionId);
  }

  async markActionAsFailed(actionId: string, error: string): Promise<void> {
    this.ensureInitialized();
    console.log("[SQLite Adapter] Marking action as failed:", actionId, error);
  }

  async clearSyncedActions(): Promise<void> {
    this.ensureInitialized();
    console.log("[SQLite Adapter] Clearing synced actions");
  }

  // ==================== UTILITY OPERATIONS ====================

  async deleteAllData(): Promise<void> {
    this.ensureInitialized();
    console.log("[SQLite Adapter] Deleting all data");
  }

  getInstanceData(): unknown | null {
    return null;
  }
}

/**
 * AsyncStorage Database Adapter Implementation
 */
class AsyncStorageDatabaseAdapter implements IDatabaseAdapter {
  private isInitialized = false;

  async initialize(): Promise<void> {
    this.isInitialized = true;
    console.log("[AsyncStorage Adapter] Initialized");
  }

  async close(): Promise<void> {
    this.isInitialized = false;
    console.log("[AsyncStorage Adapter] Closed");
  }

  private ensureInitialized(): void {
    if (!this.isInitialized) {
      throw new Error(
        "AsyncStorage adapter is not initialized. Call initialize() first.",
      );
    }
  }

  // ==================== USER OPERATIONS ====================

  async saveUser(user: {
    id: string;
    email: string;
    name: string;
  }): Promise<void> {
    this.ensureInitialized();
    console.log("[AsyncStorage Adapter] Saving user:", user);
  }

  async getUser(userId: string): Promise<any> {
    this.ensureInitialized();
    console.log("[AsyncStorage Adapter] Getting user:", userId);
    return null;
  }

  async getAllUsers(): Promise<any[]> {
    this.ensureInitialized();
    console.log("[AsyncStorage Adapter] Getting all users");
    return [];
  }

  async deleteUser(userId: string): Promise<void> {
    this.ensureInitialized();
    console.log("[AsyncStorage Adapter] Deleting user:", userId);
  }

  // ==================== AUTH SESSION OPERATIONS ====================

  async saveAuthSession(session: {
    userId: string;
    token: string;
    email: string;
  }): Promise<void> {
    this.ensureInitialized();
    console.log("[AsyncStorage Adapter] Saving auth session:", session.userId);
  }

  async getActiveSession(): Promise<any> {
    this.ensureInitialized();
    console.log("[AsyncStorage Adapter] Getting active session");
    return null;
  }

  async getSessionByUserId(userId: string): Promise<any> {
    this.ensureInitialized();
    console.log("[AsyncStorage Adapter] Getting session by user ID:", userId);
    return null;
  }

  async deleteSession(sessionId: string): Promise<void> {
    this.ensureInitialized();
    console.log("[AsyncStorage Adapter] Deleting session:", sessionId);
  }

  async clearAllSessions(): Promise<void> {
    this.ensureInitialized();
    console.log("[AsyncStorage Adapter] Clearing all sessions");
  }

  // ==================== OFFLINE ACTION OPERATIONS ====================

  async queueOfflineAction(action: {
    actionType: string;
    payload: any;
  }): Promise<void> {
    this.ensureInitialized();
    console.log(
      "[AsyncStorage Adapter] Queuing offline action:",
      action.actionType,
    );
  }

  async getPendingActions(): Promise<any[]> {
    this.ensureInitialized();
    console.log("[AsyncStorage Adapter] Getting pending actions");
    return [];
  }

  async markActionAsSynced(actionId: string): Promise<void> {
    this.ensureInitialized();
    console.log("[AsyncStorage Adapter] Marking action as synced:", actionId);
  }

  async markActionAsFailed(actionId: string, error: string): Promise<void> {
    this.ensureInitialized();
    console.log(
      "[AsyncStorage Adapter] Marking action as failed:",
      actionId,
      error,
    );
  }

  async clearSyncedActions(): Promise<void> {
    this.ensureInitialized();
    console.log("[AsyncStorage Adapter] Clearing synced actions");
  }

  // ==================== UTILITY OPERATIONS ====================

  async deleteAllData(): Promise<void> {
    this.ensureInitialized();
    console.log("[AsyncStorage Adapter] Deleting all data");
  }

  getInstanceData(): unknown | null {
    return null;
  }
}

/**
 * Mock Database Adapter for Testing
 */
class MockDatabaseAdapter implements IDatabaseAdapter {
  private isInitialized = false;
  private users: Map<string, any> = new Map();
  private sessions: Map<string, any> = new Map();
  private offlineActions: Map<string, any> = new Map();

  async initialize(): Promise<void> {
    this.isInitialized = true;
    console.log("[Mock Adapter] Initialized");
  }

  async close(): Promise<void> {
    this.isInitialized = false;
    console.log("[Mock Adapter] Closed");
  }

  private ensureInitialized(): void {
    if (!this.isInitialized) {
      throw new Error(
        "Mock adapter is not initialized. Call initialize() first.",
      );
    }
  }

  // ==================== USER OPERATIONS ====================

  async saveUser(user: {
    id: string;
    email: string;
    name: string;
  }): Promise<void> {
    this.ensureInitialized();
    this.users.set(user.id, user);
    console.log("[Mock Adapter] Saved user:", user);
  }

  async getUser(userId: string): Promise<any> {
    this.ensureInitialized();
    return this.users.get(userId) || null;
  }

  async getAllUsers(): Promise<any[]> {
    this.ensureInitialized();
    return Array.from(this.users.values());
  }

  async deleteUser(userId: string): Promise<void> {
    this.ensureInitialized();
    this.users.delete(userId);
  }

  // ==================== AUTH SESSION OPERATIONS ====================

  async saveAuthSession(session: {
    userId: string;
    token: string;
    email: string;
  }): Promise<void> {
    this.ensureInitialized();
    this.sessions.set(session.userId, {
      id: `session_${Date.now()}`,
      ...session,
    });
  }

  async getActiveSession(): Promise<any> {
    this.ensureInitialized();
    const sessions = Array.from(this.sessions.values());
    return sessions.length > 0 ? sessions[0] : null;
  }

  async getSessionByUserId(userId: string): Promise<any> {
    this.ensureInitialized();
    return this.sessions.get(userId) || null;
  }

  async deleteSession(sessionId: string): Promise<void> {
    this.ensureInitialized();
    this.sessions.delete(sessionId);
  }

  async clearAllSessions(): Promise<void> {
    this.ensureInitialized();
    this.sessions.clear();
  }

  // ==================== OFFLINE ACTION OPERATIONS ====================

  async queueOfflineAction(action: {
    actionType: string;
    payload: any;
  }): Promise<void> {
    this.ensureInitialized();
    const actionId = `action_${Date.now()}`;
    this.offlineActions.set(actionId, {
      id: actionId,
      ...action,
      status: "pending",
    });
  }

  async getPendingActions(): Promise<any[]> {
    this.ensureInitialized();
    return Array.from(this.offlineActions.values()).filter(
      (a) => a.status === "pending",
    );
  }

  async markActionAsSynced(actionId: string): Promise<void> {
    this.ensureInitialized();
    const action = this.offlineActions.get(actionId);
    if (action) {
      action.status = "synced";
    }
  }

  async markActionAsFailed(actionId: string, error: string): Promise<void> {
    this.ensureInitialized();
    const action = this.offlineActions.get(actionId);
    if (action) {
      action.status = "failed";
      action.error = error;
    }
  }

  async clearSyncedActions(): Promise<void> {
    this.ensureInitialized();
    for (const [key, action] of this.offlineActions.entries()) {
      if (action.status === "synced") {
        this.offlineActions.delete(key);
      }
    }
  }

  // ==================== UTILITY OPERATIONS ====================

  async deleteAllData(): Promise<void> {
    this.ensureInitialized();
    this.users.clear();
    this.sessions.clear();
    this.offlineActions.clear();
  }

  getInstanceData(): unknown | null {
    return {
      users: Array.from(this.users.values()),
      sessions: Array.from(this.sessions.values()),
      offlineActions: Array.from(this.offlineActions.values()),
    };
  }
}

/**
 * Export factory instance
 */
export const databaseAdapterFactory = DatabaseAdapterFactory.getInstance();

/**
 * Get current database adapter
 */
export const getDatabaseAdapter = (): IDatabaseAdapter => {
  return databaseAdapterFactory.getAdapter();
};

/**
 * Switch database type
 */
export const switchDatabase = async (type: DatabaseType): Promise<void> => {
  await databaseAdapterFactory.switchDatabase(type);
};

/**
 * Get current database type
 */
export const getCurrentDatabaseType = (): DatabaseType => {
  return databaseAdapterFactory.getCurrentType();
};
