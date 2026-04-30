/**
 * Realm Context Provider
 * Provides centralized Realm manager access to all components
 * Handles initialization and cleanup
 */

import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { getRealmManager, IRealmManager } from "./realmManager";

interface RealmContextType {
  realmManager: IRealmManager | null;
  isInitialized: boolean;
  error: Error | null;
}

const RealmContext = createContext<RealmContextType | undefined>(undefined);

interface RealmProviderProps {
  children: ReactNode;
}

/**
 * Realm Provider Component
 * Wrap your app with this to provide Realm access
 */
export const RealmProvider: React.FC<RealmProviderProps> = ({ children }) => {
  const [realmManager, setRealmManager] = useState<IRealmManager | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const initializeRealm = async () => {
      try {
        const manager = getRealmManager();
        await manager.initialize();
        setRealmManager(manager);
        setIsInitialized(true);
        setError(null);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        setIsInitialized(false);
        console.error("Failed to initialize Realm:", error);
      }
    };

    initializeRealm();

    // Cleanup on unmount
    return () => {
      const cleanup = async () => {
        try {
          const manager = getRealmManager();
          await manager.close();
        } catch (err) {
          console.error("Failed to close Realm:", err);
        }
      };
      cleanup();
    };
  }, []);

  const value: RealmContextType = {
    realmManager,
    isInitialized,
    error,
  };

  return <RealmContext.Provider value={value}>{children}</RealmContext.Provider>;
};

/**
 * Hook to access Realm Manager from any component
 * Usage: const { realmManager } = useRealm();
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
 * Hook to check if Realm is initialized
 * Usage: const isReady = useRealmReady();
 */
export const useRealmReady = (): boolean => {
  const { isInitialized } = useRealm();
  return isInitialized;
};

/**
 * Hook to get Realm initialization error
 * Usage: const error = useRealmError();
 */
export const useRealmError = (): Error | null => {
  const { error } = useRealm();
  return error;
};
