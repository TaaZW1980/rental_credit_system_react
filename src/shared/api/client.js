import { API_BASE_URL } from "../../backend_config";

const API_BASE = API_BASE_URL.replace(/\/$/, "");

const ACCESS_KEY = "rental_credit_access";
const REFRESH_KEY = "rental_credit_refresh";

export function getAccessToken() {
  return localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY);
}

export function setTokens({ access, refresh }) {
  if (access) localStorage.setItem(ACCESS_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

async function parseJsonSafe(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * @param {string} path — e.g. "/api/auth/me/"
 * @param {RequestInit} options
 */
export async function apiFetch(path, options = {}) {
  const url = path.startsWith("http") ? path : `${API_BASE}${path}`;
  const headers = new Headers(options.headers || {});

  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = getAccessToken();
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response = await fetch(url, { ...options, headers });

  if (response.status === 401 && getRefreshToken()) {
    const refreshed = await fetch(`${API_BASE}/api/auth/token/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh: getRefreshToken() }),
    });
    if (refreshed.ok) {
      const data = await refreshed.json();
      if (data.access) {
        setTokens({ access: data.access });
        headers.set("Authorization", `Bearer ${data.access}`);
        response = await fetch(url, { ...options, headers });
      }
    } else {
      clearTokens();
    }
  }

  const data = await parseJsonSafe(response);
  if (!response.ok) {
    const err = new Error(
      typeof data === "object" && data?.detail
        ? String(data.detail)
        : `Request failed (${response.status})`
    );
    err.status = response.status;
    err.body = data;
    throw err;
  }
  return data;
}
