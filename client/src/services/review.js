import { api } from "@/services/apiClient";

export function listRules({ status = "PENDING", page = 0, size = 20 } = {}, { signal } = {}) {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  if (status) params.set("status", status);
  return api.get(`/api/v1/admin/rules?${params}`, { signal });
}

export const approveRule = (id) => api.patch(`/api/v1/admin/rules/${encodeURIComponent(id)}/approve`);
export const rejectRule = ({ id, reason }) => api.patch(`/api/v1/admin/rules/${encodeURIComponent(id)}/reject`, { reason });
