import { api } from "@/services/apiClient";

const pageQuery = ({ page = 0, size = 20 } = {}) => new URLSearchParams({ page: String(page), size: String(size) });

export const getCollectionStatus = ({ signal } = {}) => api.get("/api/v1/admin/data/status", { signal });
export const startCollection = () => api.post("/api/v1/admin/data/refresh");
export const listDocuments = (paging, { signal } = {}) => api.get(`/api/v1/admin/data/documents?${pageQuery(paging)}`, { signal });
export const getDocument = (id, { signal } = {}) => api.get(`/api/v1/admin/data/documents/${encodeURIComponent(id)}`, { signal });
export const getDocumentOriginal = (id) => api.get(`/api/v1/admin/data/documents/${encodeURIComponent(id)}/original`, { responseType: "blob" });

export function listUsers(paging, { signal } = {}) {
  const params = pageQuery(paging);
  params.set("sort", "id,asc");
  return api.get(`/api/v1/auth/users?${params}`, { signal });
}

export const deactivateUser = (id) => api.patch(`/api/v1/auth/users/${encodeURIComponent(id)}/deactivate`);
export const correctProtectedFields = ({ id, dateOfBirth, biologicalSex, citizenship }) =>
  api.put(`/api/v1/profile/users/${encodeURIComponent(id)}/protected-fields`, { dateOfBirth, biologicalSex, citizenship });
