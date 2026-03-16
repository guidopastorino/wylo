import { api } from "./axios";

/**
 * Fetcher for React Query using axios.
 * Use with queryFn: () => fetcher<T>("/api/...")
 */
export async function fetcher<T>(url: string): Promise<T> {
  const { data } = await api.get<T>(url);
  return data;
}
