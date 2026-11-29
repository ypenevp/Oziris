import useAuthStore from "@/store/AuthStore";

const API_URL = import.meta.env.VITE_API_URL ?? "";

export class ApiError extends Error {
  constructor(message, { status = 0, data = null, isNetworkError = false } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
    this.isNetworkError = isNetworkError;
  }
}

async function readBody(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function errorMessage(data, status) {
  if (data && typeof data === "object") {
    return data.message || data.detail || data.error || `Request failed (${status})`;
  }
  if (typeof data === "string" && data.length < 200) return data;
  return `Request failed (${status})`;
}

let refreshPromise = null;

function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = runRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

async function runRefresh() {
  const { refreshToken, setSession, clearSession } = useAuthStore.getState();
  if (!refreshToken) return false;
  try {
    const tokens = await request("POST", "/api/v1/auth/refresh", { body: { refreshToken }, auth: false });
    setSession(tokens);
    return true;
  } catch (error) {
    if (error.isNetworkError || error.name === "AbortError") throw error;
    clearSession();
    return false;
  }
}

async function request(method, path, { body, signal, headers, auth = true, responseType = "json" } = {}, isRetry = false) {
  const accessToken = auth ? useAuthStore.getState().accessToken : null;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Accept: "application/json",
        "Accept-Language": "bg",
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("Network error", { isNetworkError: true });
  }

  if (response.status === 401 && auth && !isRetry && useAuthStore.getState().refreshToken) {
    const refreshed = await refreshSession();
    if (refreshed) return request(method, path, { body, signal, headers, auth, responseType }, true);
  }

  if (!response.ok) {
    const data = await readBody(response);
    throw new ApiError(errorMessage(data, response.status), { status: response.status, data });
  }
  return responseType === "blob" ? response.blob() : readBody(response);
}

export const api = {
  get: (path, options) => request("GET", path, options),
  post: (path, body, options) => request("POST", path, { ...options, body }),
  put: (path, body, options) => request("PUT", path, { ...options, body }),
  patch: (path, body, options) => request("PATCH", path, { ...options, body }),
  delete: (path, options) => request("DELETE", path, options),
};
