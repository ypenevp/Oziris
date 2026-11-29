import { api } from "@/services/apiClient";

export const getCitizenProfile = ({ signal } = {}) => api.get("/api/v1/profile", { signal });
export const createCitizenProfile = (body) => api.post("/api/v1/profile", body);
export const updateCitizenProfile = (body) => api.put("/api/v1/profile", body);
export const getRegions = ({ signal } = {}) => api.get("/api/v1/municipalities/regions", { signal });
