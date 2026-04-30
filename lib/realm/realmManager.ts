/**
 * Realm Manager Service
 * Centralized service for all Realm database operations
 * Handles CRUD operations, queries, and offline data management
 */

import Realm from "realm";
import { UserSchema, AuthSessionSchema, OfflineActionSchema, realmSchemas } from "./schemas";
import { v4 as uuidv4 } from "uuid";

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
  getRealmInstance(): Realm | null;
}

class RealmManager implements IRealmManager {
  private realm: Realm | null = null;
  private isInitialized = false;

  /**
   * Initialize Realm database
   */
  async initialize(): Promise<void> {
    try {
      if (this.isInitialized && this.realm) {
        return;
      }

      this.realm = await Realm.open({
        schema: realmSchemas as any,
        schemaVersion: 1,
      });

      this.isInitialized = true;
      console.log("✓ Realm initialized successfully");
    } catch (error) {
      console.error("✗ Failed to initialize Realm:", error);
      throw error;
    }
  }

  /**
   * Close Realm connection
   */
  async close(): Promise<void> {
    try {
      if (this.realm && !this.realm.isClosed) {
        this.realm.close();
        this.realm = null;
        this.isInitialized = false;
        console.log("✓ Realm closed successfully");
      }
    } catch (error) {
      console.error("✗ Failed to close Realm:", error);
    }
  }

  /**
   * Get Realm instance
   */
  getRealmInstance(): Realm | null {
    return this.realm;
  }

  /**
   * Ensure Realm is initialized
   */
  private ensureInitialized(): void {
    if (!this.realm || !this.isInitialized) {
      throw new Error("Realm is not initialized. Call initialize() first.");
    }
  }

  // ==================== USER OPERATIONS ====================

  /**
   * Save or update user
   */
  async saveUser(user: { id: string; email: string; name: string }): Promise<void> {
    try {
      this.ensureInitialized();

      this.realm!.write(() => {
        this.realm!.create(
          "User",
          {
            _id: user.id,
            id: user.id,
            email: user.email,
            name: user.name,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          Realm.UpdateMode.Modified
        );
      });

      console.log(`✓ User saved: ${user.email}`);
    } catch (error) {
      console.error("✗ Failed to save user:", error);
      throw error;
    }
  }

  /**
   * Get user by ID
   */
  async getUser(userId: string): Promise<any> {
    try {
      this.ensureInitialized();

      const user = this.realm!.objectForPrimaryKey("User", userId);
      return user ? JSON.parse(JSON.stringify(user)) : null;
    } catch (error) {
      console.error("✗ Failed to get user:", error);
      throw error;
    }
  }

  /**
   * Get all users
   */
  async getAllUsers(): Promise<any[]> {
    try {
      this.ensureInitialized();

      const users = this.realm!.objects("User");
      return JSON.parse(JSON.stringify(users));
    } catch (error) {
      console.error("✗ Failed to get all users:", error);
      throw error;
    }
  }

  /**
   * Delete user
   */
  async deleteUser(userId: string): Promise<void> {
    try {
      this.ensureInitialized();

      this.realm!.write(() => {
        const user = this.realm!.objectForPrimaryKey("User", userId);
        if (user) {
          this.realm!.delete(user);
        }
      });

      console.log(`✓ User deleted: ${userId}`);
    } catch (error) {
      console.error("✗ Failed to delete user:", error);
      throw error;
    }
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
    try {
      this.ensureInitialized();

      const sessionId = uuidv4();
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

      this.realm!.write(() => {
        this.realm!.create("AuthSession", {
          _id: sessionId,
          userId: session.userId,
          token: session.token,
          email: session.email,
          isActive: true,
          createdAt: new Date(),
          expiresAt: expiresAt,
          lastSyncedAt: new Date(),
        });
      });

      console.log(`✓ Auth session saved for user: ${session.email}`);
    } catch (error) {
      console.error("✗ Failed to save auth session:", error);
      throw error;
    }
  }

  /**
   * Get active session
   */
  async getActiveSession(): Promise<any> {
    try {
      this.ensureInitialized();

      const sessions = this.realm!.objects("AuthSession").filtered("isActive == true");
      if (sessions.length > 0) {
        return JSON.parse(JSON.stringify(sessions[0]));
      }
      return null;
    } catch (error) {
      console.error("✗ Failed to get active session:", error);
      throw error;
    }
  }

  /**
   * Get session by user ID
   */
  async getSessionByUserId(userId: string): Promise<any> {
    try {
      this.ensureInitialized();

      const session = this.realm!.objects("AuthSession").filtered(`userId == "${userId}"`)[0];
      return session ? JSON.parse(JSON.stringify(session)) : null;
    } catch (error) {
      console.error("✗ Failed to get session by user ID:", error);
      throw error;
    }
  }

  /**
   * Delete session
   */
  async deleteSession(sessionId: string): Promise<void> {
    try {
      this.ensureInitialized();

      this.realm!.write(() => {
        const session = this.realm!.objectForPrimaryKey("AuthSession", sessionId);
        if (session) {
          this.realm!.delete(session);
        }
      });

      console.log(`✓ Auth session deleted: ${sessionId}`);
    } catch (error) {
      console.error("✗ Failed to delete session:", error);
      throw error;
    }
  }

  /**
   * Clear all sessions
   */
  async clearAllSessions(): Promise<void> {
    try {
      this.ensureInitialized();

      this.realm!.write(() => {
        const sessions = this.realm!.objects("AuthSession");
        this.realm!.delete(sessions);
      });

      console.log("✓ All auth sessions cleared");
    } catch (error) {
      console.error("✗ Failed to clear sessions:", error);
      throw error;
    }
  }

  // ==================== OFFLINE ACTION OPERATIONS ====================

  /**
   * Queue an offline action for later sync
   */
  async queueOfflineAction(action: {
    actionType: string;
    payload: any;
  }): Promise<void> {
    try {
      this.ensureInitialized();

      const actionId = uuidv4();

      this.realm!.write(() => {
        this.realm!.create("OfflineAction", {
          _id: actionId,
          actionType: action.actionType,
          payload: JSON.stringify(action.payload),
          status: "pending",
          createdAt: new Date(),
        });
      });

      console.log(`✓ Offline action queued: ${action.actionType}`);
    } catch (error) {
      console.error("✗ Failed to queue offline action:", error);
      throw error;
    }
  }

  /**
   * Get all pending actions
   */
  async getPendingActions(): Promise<any[]> {
    try {
      this.ensureInitialized();

      const actions = this.realm!.objects("OfflineAction").filtered('status == "pending"');
      return JSON.parse(JSON.stringify(actions));
    } catch (error) {
      console.error("✗ Failed to get pending actions:", error);
      throw error;
    }
  }

  /**
   * Mark action as synced
   */
  async markActionAsSynced(actionId: string): Promise<void> {
    try {
      this.ensureInitialized();

      this.realm!.write(() => {
        const action = this.realm!.objectForPrimaryKey("OfflineAction", actionId);
        if (action) {
          (action as any).status = "synced";
          (action as any).syncedAt = new Date();
        }
      });

      console.log(`✓ Action marked as synced: ${actionId}`);
    } catch (error) {
      console.error("✗ Failed to mark action as synced:", error);
      throw error;
    }
  }

  /**
   * Mark action as failed
   */
  async markActionAsFailed(actionId: string, error: string): Promise<void> {
    try {
      this.ensureInitialized();

      this.realm!.write(() => {
        const action = this.realm!.objectForPrimaryKey("OfflineAction", actionId);
        if (action) {
          (action as any).status = "failed";
          (action as any).error = error;
        }
      });

      console.log(`✓ Action marked as failed: ${actionId}`);
    } catch (error) {
      console.error("✗ Failed to mark action as failed:", error);
      throw error;
    }
  }

  /**
   * Clear all synced actions
   */
  async clearSyncedActions(): Promise<void> {
    try {
      this.ensureInitialized();

      this.realm!.write(() => {
        const syncedActions = this.realm!.objects("OfflineAction").filtered(
          'status == "synced"'
        );
        this.realm!.delete(syncedActions);
      });

      console.log("✓ All synced actions cleared");
    } catch (error) {
      console.error("✗ Failed to clear synced actions:", error);
      throw error;
    }
  }

  // ==================== UTILITY OPERATIONS ====================

  /**
   * Delete all data from Realm
   */
  async deleteAllData(): Promise<void> {
    try {
      this.ensureInitialized();

      this.realm!.write(() => {
        this.realm!.deleteAll();
      });

      console.log("✓ All Realm data deleted");
    } catch (error) {
      console.error("✗ Failed to delete all data:", error);
      throw error;
    }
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
