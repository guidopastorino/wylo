import { QueryClient } from "@tanstack/react-query";

/**
 * Default options for React Query.
 * Used when creating fresh QueryClient instances.
 */
export const queryClientDefaults = {
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1m - avoid refetch on mount with SSR
      gcTime: 5 * 60 * 1000, // 5m (formerly cacheTime)
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
} as const;

/**
 * Creates a new QueryClient with sensible defaults.
 * Use inside React state (useState) so each request gets its own cache.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient(queryClientDefaults);
}
