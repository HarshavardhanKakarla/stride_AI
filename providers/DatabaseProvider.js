import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { initDatabase, getDatabase } from '../platform/database';

/**
 * @typedef {object} DatabaseContextValue
 * @property {boolean} isReady Whether the SQLite database has finished initializing and migrating
 * @property {Error|null} error Initialization error if setup failed
 * @property {import('expo-sqlite').SQLiteDatabase|null} db Active database handle when ready
 * @property {() => Promise<void>} retry Re-attempts database initialization
 */

/** @type {React.Context<DatabaseContextValue|null>} */
const DatabaseContext = createContext(null);

/**
 * Initializes the local SQLite database on mount and runs pending migrations.
 * Provides initialization status and database handle to descendants.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children
 * @param {React.ReactNode} [props.loadingFallback] Optional custom loading view while DB boots
 * @returns {React.ReactElement}
 */
export function DatabaseProvider({ children, loadingFallback }) {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState(null);
  const [db, setDb] = useState(null);

  const initialize = useCallback(async () => {
    setError(null);
    try {
      const database = await initDatabase();
      setDb(database);
      setIsReady(true);
    } catch (err) {
      const normalized = err instanceof Error ? err : new Error(String(err));
      setError(normalized);
      setIsReady(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function boot() {
      try {
        const database = await initDatabase();
        if (isMounted) {
          setDb(database);
          setIsReady(true);
        }
      } catch (err) {
        if (isMounted) {
          const normalized = err instanceof Error ? err : new Error(String(err));
          setError(normalized);
          setIsReady(false);
        }
      }
    }

    boot();

    return () => {
      isMounted = false;
    };
  }, []);

  if (error) {
    return (
      <View style={styles.container} accessibilityRole="alert">
        <Text style={styles.title}>Storage Initialization Failed</Text>
        <Text style={styles.message}>{error.message}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={initialize}
          accessibilityRole="button"
          accessibilityLabel="Retry database initialization"
        >
          <Text style={styles.retryLabel}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!isReady) {
    if (loadingFallback) {
      return <>{loadingFallback}</>;
    }
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={styles.loadingText}>Preparing StrideAI workspace...</Text>
      </View>
    );
  }

  return (
    <DatabaseContext.Provider
      value={{
        isReady,
        error,
        db: db || getDatabase(),
        retry: initialize,
      }}
    >
      {children}
    </DatabaseContext.Provider>
  );
}

/**
 * Hook to access database readiness state and handle from DatabaseProvider.
 *
 * @returns {DatabaseContextValue}
 */
export function useDatabase() {
  const ctx = useContext(DatabaseContext);
  if (!ctx) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return ctx;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    color: '#9CA3AF',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  loadingText: {
    color: '#9CA3AF',
    fontSize: 14,
    marginTop: 12,
  },
  retryButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});

export default DatabaseProvider;
