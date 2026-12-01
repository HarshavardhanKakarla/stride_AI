import React, { useMemo } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

/**
 * Default TanStack Query configuration tuned for offline-first local SQLite
 * and heavy biomechanical analysis computations.
 *
 * @returns {QueryClient}
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 30,
        retry: 1,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

/**
 * Provides a configured TanStack QueryClient to the component tree.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children
 * @param {QueryClient} [props.client] Optional pre-configured QueryClient (useful in tests)
 * @returns {React.ReactElement}
 */
export function QueryProvider({ children, client }) {
  const queryClient = useMemo(() => client ?? createQueryClient(), [client]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}

export default QueryProvider;
