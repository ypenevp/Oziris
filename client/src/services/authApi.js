import { api } from "@/services/apiClient";

const BASE = "/api/v1/auth";
const PUBLIC = { auth: false };

export function register({ firstName, lastName, email, password }) {
  return api.post(`${BASE}/register`, { firstName, lastName, email, password }, PUBLIC);
}

export function verifyEmail({ email, code }) {
  return api.post(`${BASE}/verify-email`, { email, code }, PUBLIC);
}

export function resendCode({ email }) {
  return api.post(`${BASE}/resend-code`, { email }, PUBLIC);
}

export function login({ email, password }) {
  return api.post(`${BASE}/login`, { email, password }, PUBLIC);
}

export function logout({ refreshToken }) {
  return api.post(`${BASE}/logout`, { refreshToken }, PUBLIC);
}

export function forgotPassword({ email }) {
  return api.post(`${BASE}/forgot-password`, { email }, PUBLIC);
}

export function resetPassword({ email, code, newPassword, confirmPassword }) {
  return api.post(`${BASE}/reset-password`, { email, code, newPassword, confirmPassword }, PUBLIC);
}

export function getMe({ signal } = {}) {
  return api.get(`${BASE}/me`, { signal });
}
