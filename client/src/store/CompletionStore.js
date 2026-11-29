import { create } from "zustand";

const useCompletionStore = create((set) => ({
  last: null,
  showCompletion: (item) => set({ last: item }),
  clearCompletion: () => set({ last: null }),
}));

export default useCompletionStore;
