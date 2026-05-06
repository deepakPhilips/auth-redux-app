/**
 * Realm Manager Service
 * Centralized service for all database operations through adapters
 * Handles CRUD operations, queries, and offline data management
 *
 * This manager uses the database adapter layer, allowing easy switching
 * between different database implementations (Realm, SQLite, AsyncStorage, etc.)
 */

import { IDatabaseAdapter, getDatabaseAdapter } from "./databaseAdapter";

/**
 * IRealmManager Interface
 * Maintains backward compatibility with existing code
 * Actually uses underlying database adapters
 */
export interface IRealmManager {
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
  getRealmInstance(): unknown | null;
}

/**
 * RealmManager Class
 * Adapter wrapper that delegates to the current database adapter
 */
class RealmManager implements IRealmManager {
  private adapter: IDatabaseAdapter;

  constructor() {
    this.adapter = getDatabaseAdapter();
  }

  /**
   * Initialize the database adapter
   */
  async initialize(): Promise<void> {
    await this.adapter.initialize();
  }

  /**
   * Close the database adapter
   */
  async close(): Promise<void> {
    await this.adapter.close();
  }

  /**
   * Get adapter instance data (for Realm compatibility)
   */
  getRealmInstance(): unknown | null {
    return this.adapter.getInstanceData();
  }

  // ==================== USER OPERATIONS ====================

  /**
   * Save or update user
   */
  async saveUser(user: {
    id: string;
    email: string;
    name: string;
  }): Promise<void> {
    await this.adapter.saveUser(user);
  }

  /**
   * Get user by ID
   */
  async getUser(userId: string): Promise<any> {
    return await this.adapter.getUser(userId);
  }

  /**
   * Get all users
   */
  async getAllUsers(): Promise<any[]> {
    return await this.adapter.getAllUsers();
  }

  /**
   * Delete user
   */
  async deleteUser(userId: string): Promise<void> {
    await this.adapter.deleteUser(userId);
  }

  // ==================== AUTH SESSION OPERATIONS ====================

  /**
   * Save auth session
   */
  async saveAuthSession(session: {
    userId: string;
    token: string;
    email: string;
  }): Promise<void> {
    await this.adapter.saveAuthSession(session);
  }

  /**
   * Get active session
   */
  async getActiveSession(): Promise<any> {
    return await this.adapter.getActiveSession();
  }

  /**
   * Get session by user ID
   */
  async getSessionByUserId(userId: string): Promise<any> {
    return await this.adapter.getSessionByUserId(userId);
  }

  /**
   * Delete session
   */
  async deleteSession(sessionId: string): Promise<void> {
    await this.adapter.deleteSession(sessionId);
  }

  /**
   * Clear all sessions
   */
  async clearAllSessions(): Promise<void> {
    await this.adapter.clearAllSessions();
  }

  // ==================== OFFLINE ACTION OPERATIONS ====================

  /**
   * Queue an offline action for later sync
   */
  async queueOfflineAction(action: {
    actionType: string;
    payload: any;
  }): Promise<void> {
    await this.adapter.queueOfflineAction(action);
  }

  /**
   * Get all pending actions
   */
  async getPendingActions(): Promise<any[]> {
    return await this.adapter.getPendingActions();
  }

  /**
   * Mark action as synced
   */
  async markActionAsSynced(actionId: string): Promise<void> {
    await this.adapter.markActionAsSynced(actionId);
  }

  /**
   * Mark action as failed
   */
  async markActionAsFailed(actionId: string, error: string): Promise<void> {
    await this.adapter.markActionAsFailed(actionId, error);
  }

  /**
   * Clear all synced actions
   */
  async clearSyncedActions(): Promise<void> {
    await this.adapter.clearSyncedActions();
  }

  // ==================== UTILITY OPERATIONS ====================

  /**
   * Delete all data
   */
  async deleteAllData(): Promise<void> {
    await this.adapter.deleteAllData();
  }
}

// Singleton instance
let realmManagerInstance: RealmManager | null = null;

/**
 * Get or create Realm Manager instance
 */
export const getRealmManager = (): RealmManager => {
  if (!realmManagerInstance) {
    realmManagerInstance = new RealmManager();
  }
  return realmManagerInstance;
};

export default RealmManager;
