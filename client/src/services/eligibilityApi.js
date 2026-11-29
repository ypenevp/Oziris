import { api } from "@/services/apiClient";

export const getEligibility = ({ includeNotMatched = false, signal } = {}) =>
  api.get(`/api/v1/eligibility${includeNotMatched ? "?includeNotMatched=true" : ""}`, { signal });

export const getCalendarEvents = ({ signal } = {}) => api.get("/api/v1/calendar", { signal });

export const setCalendarEventCompleted = (key, dueDate, completed) =>
  api.patch(`/api/v1/calendar/${encodeURIComponent(key)}?dueDate=${encodeURIComponent(dueDate)}`, { completed });

export const simulate = (changes) => api.post("/api/v1/simulation", changes);

export const getNotificationSettings = ({ signal } = {}) => api.get("/api/v1/notifications/settings", { signal });
export const updateNotificationSettings = (settings) => api.put("/api/v1/notifications/settings", settings);
