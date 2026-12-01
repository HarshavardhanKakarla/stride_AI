import React from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryProvider } from './QueryProvider';
import { DatabaseProvider } from './DatabaseProvider';
import { ThemeProvider } from '../platform/design';

/**
 * Top-level provider composition for StrideAI.
 * Order: GestureHandlerRootView -> SafeAreaProvider -> QueryProvider -> DatabaseProvider -> ThemeProvider.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children
 * @param {import('@tanstack/react-query').QueryClient} [props.queryClient]
 * @returns {React.ReactElement}
 */
export function AppProviders({ children, queryClient }) {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <QueryProvider client={queryClient}>
          <DatabaseProvider>
            <ThemeProvider>{children}</ThemeProvider>
          </DatabaseProvider>
        </QueryProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export default AppProviders;
