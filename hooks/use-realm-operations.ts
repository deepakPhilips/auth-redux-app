/**
 * Custom Hooks for Realm Operations
 * Provides convenient hooks for common Realm operations
 */

import { useCallback, useState } from "react";
import { useRealmManager } from "@/lib/realm/realmContext";

/**
 * Hook for user operations
 */
export const useRealmUser = () => {
  const realmManager = useRealmManager();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveUser = useCallback(
    async (user: { id: string; email: string; name: string }) => {
      try {
        setLoading(true);
        setError(null);
        await realmManager.saveUser(user);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Failed to save user";
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [realmManager]
  );

  const getUser = useCallback(
    async (userId: string) => {
      try {
        setLoading(true);
        setError(null);
        return await realmManager.getUser(userId);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Failed to get user";
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [realmManager]
  );

  const getAllUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      return await realmManager.getAllUsers();
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to get users";
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [realmManager]);

  const deleteUser = useCallback(
    async (userId: string) => {
      try {
        setLoading(true);
        setError(null);
        await realmManager.deleteUser(userId);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Failed to delete user";
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [realmManager]
  );

  return { saveUser, getUser, getAllUsers, deleteUser, loading, error };
};

/**
 * Hook for auth session operations
 */
export const useRealmAuthSession = () => {
  const realmManager = useRealmManager();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveSession = useCallback(
    async (session: { userId: string; token: string; email: string }) => {
      try {
        setLoading(true);
        setError(null);
        await realmManager.saveAuthSession(session);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Failed to save session";
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [realmManager]
  );

  const getActiveSession = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      return await realmManager.getActiveSession();
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to get active session";
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [realmManager]);

  const getSessionByUserId = useCallback(
    async (userId: string) => {
      try {
        setLoading(true);
        setError(null);
        return await realmManager.getSessionByUserId(userId);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Failed to get session";
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [realmManager]
  );

  const deleteSession = useCallback(
    async (sessionId: string) => {
      try {
        setLoading(true);
        setError(null);
        await realmManager.deleteSession(sessionId);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Failed to delete session";
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [realmManager]
  );

  const clearAllSessions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await realmManager.clearAllSessions();
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to clear sessions";
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [realmManager]);

  return {
    saveSession,
    getActiveSession,
    getSessionByUserId,
    deleteSession,
    clearAllSessions,
    loading,
    error,
  };
};

/**
 * Hook for offline action operations
 */
export const useRealmOfflineActions = () => {
  const realmManager = useRealmManager();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const queueAction = useCallback(
    async (action: { actionType: string; payload: any }) => {
      try {
        setLoading(true);
        setError(null);
        await realmManager.queueOfflineAction(action);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Failed to queue action";
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [realmManager]
  );

  const getPendingActions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      return await realmManager.getPendingActions();
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to get pending actions";
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [realmManager]);

  const markAsSynced = useCallback(
    async (actionId: string) => {
      try {
        setLoading(true);
        setError(null);
        await realmManager.markActionAsSynced(actionId);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Failed to mark action as synced";
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [realmManager]
  );

  const markAsFailed = useCallback(
    async (actionId: string, failureError: string) => {
      try {
        setLoading(true);
        setError(null);
        await realmManager.markActionAsFailed(actionId, failureError);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Failed to mark action as failed";
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [realmManager]
  );

  const clearSyncedActions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await realmManager.clearSyncedActions();
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to clear synced actions";
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [realmManager]);

  return {
    queueAction,
    getPendingActions,
    markAsSynced,
    markAsFailed,
    clearSyncedActions,
    loading,
    error,
  };
};
