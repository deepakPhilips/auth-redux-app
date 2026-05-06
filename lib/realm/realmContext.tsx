/**
 * Realm Context Provider
 * Provides centralized database manager access to all components
 * Handles initialization and cleanup
 *
 * Supports switching between different database implementations
 * (Realm, SQLite, AsyncStorage, Mock) at runtime
 */

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { getRealmManager, IRealmManager } from "./realmManager";
import {
  switchDatabase,
  getCurrentDatabaseType,
  DatabaseType,
  getDatabaseAdapter,
} from "./databaseAdapter";

interface RealmContextType {
  realmManager: IRealmManager | null;
  isInitialized: boolean;
  error: Error | null;
  currentDatabaseType: DatabaseType;
  switchDatabase: (type: DatabaseType) => Promise<void>;
}

const RealmContext = createContext<RealmContextType | undefined>(undefined);

interface RealmProviderProps {
  children: ReactNode;
  initialDatabaseType?: DatabaseType;
}

/**
 * Realm Provider Component
 * Wrap your app with this to provide database access
 */
export const RealmProvider: React.FC<RealmProviderProps> = ({
  children,
  initialDatabaseType = "realm",
}) => {
  const [realmManager, setRealmManager] = useState<IRealmManager | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [currentDatabaseType, setCurrentDatabaseType] = useState<DatabaseType>(
    getCurrentDatabaseType(),
  );

  useEffect(() => {
    const initializeDatabase = async () => {
      try {
        // Switch to initial database type if specified
        if (initialDatabaseType !== getCurrentDatabaseType()) {
          await switchDatabase(initialDatabaseType);
          setCurrentDatabaseType(initialDatabaseType);
        }

        const manager = getRealmManager();
        await manager.initialize();
        setRealmManager(manager);
        setIsInitialized(true);
        setError(null);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        setIsInitialized(false);
        console.error("Failed to initialize database:", error);
      }
    };

    initializeDatabase();

    // Cleanup on unmount
    return () => {
      const cleanup = async () => {
        try {
          const manager = getRealmManager();
          await manager.close();
        } catch (err) {
          console.error("Failed to close database:", err);
        }
      };
      cleanup();
    };
  }, [initialDatabaseType]);

  const handleSwitchDatabase = async (newType: DatabaseType) => {
    try {
      setError(null);
      await switchDatabase(newType);
      setCurrentDatabaseType(newType);
      // Re-initialize the manager with new adapter
      const manager = getRealmManager();
      await manager.initialize();
      setRealmManager(manager);
      setIsInitialized(true);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      setIsInitialized(false);
      console.error("Failed to switch database:", error);
    }
  };

  const value: RealmContextType = {
    realmManager,
    isInitialized,
    error,
    currentDatabaseType,
    switchDatabase: handleSwitchDatabase,
  };

  return (
    <RealmContext.Provider value={value}>{children}</RealmContext.Provider>
  );
};

/**
 * Hook to access full Realm context
 * Usage: const { realmManager, currentDatabaseType } = useRealm();
 */
export const useRealm = (): RealmContextType => {
  const context = useContext(RealmContext);
  if (context === undefined) {
    throw new Error("useRealm must be used within a RealmProvider");
  }
  return context;
};

/**
 * Hook to access only the Realm Manager instance
 * Usage: const realmManager = useRealmManager();
 */
export const useRealmManager = (): IRealmManager => {
  const { realmManager } = useRealm();
  if (!realmManager) {
    throw new Error("Realm Manager is not initialized");
  }
  return realmManager;
};

/**
 * Hook to check if database is initialized
 * Usage: const isReady = useRealmReady();
 */
export const useRealmReady = (): boolean => {
  const { isInitialized } = useRealm();
  return isInitialized;
};

/**
 * Hook to get database initialization error
 * Usage: const error = useRealmError();
 */
export const useRealmError = (): Error | null => {
  const { error } = useRealm();
  return error;
};

/**
 * Hook to get current database type and switch databases
 * Usage: const { currentType, switchDB } = useDatabaseType();
 */
export const useDatabaseType = () => {
  const { currentDatabaseType, switchDatabase } = useRealm();
  return {
    currentType: currentDatabaseType,
    switchDB: switchDatabase,
  };
};

/**
 * Hook to switch database type
 * Usage: const switchDB = useSwitchDatabase();
 */
export const useSwitchDatabase = () => {
  const { switchDatabase } = useRealm();
  return switchDatabase;
};
