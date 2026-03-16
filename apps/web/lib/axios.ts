import axios from "axios";

/**
 * Base URL for API requests.
 * In browser: same origin (Next.js rewrites /api to backend).
 * On server: use NEXT_PUBLIC_API_URL if set, else empty (relative).
 */
function getBaseURL(): string {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return process.env.NEXT_PUBLIC_API_URL ?? "";
}

/**
 * Axios instance for API requests.
 * - Sends credentials (cookies) with every request
 * - 30s timeout
 * - Base URL from getBaseURL()
 */
export const api = axios.create({
  baseURL: getBaseURL(),
  timeout: 30_000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});
