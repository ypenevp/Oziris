import { create } from "zustand";
import useCompletionStore from "@/store/CompletionStore";
import { queryClient } from "@/lib/queryClient";

const useAuthStore = create((set) => ({
  accessToken: null,
  refreshToken: null,

  setSession: ({ accessToken, refreshToken }) => set({ accessToken, refreshToken }),

  clearSession: () => {
    queryClient.clear();
    useCompletionStore.getState().clearCompletion();
    set({ accessToken: null, refreshToken: null });
  },
}));

export const selectIsAuthenticated = (s) => s.accessToken !== null;

export default useAuthStore;
