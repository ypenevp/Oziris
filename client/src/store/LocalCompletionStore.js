import { create } from "zustand";
import { persist } from "zustand/middleware";

const useLocalCompletionStore = create(
  persist(
    (set, get) => ({
      byUser: {},
      isDone: (userId, ruleId) => (get().byUser[userId] ?? []).includes(ruleId),
      setDone: (userId, ruleId, done) =>
        set((state) => {
          const current = (state.byUser[userId] ?? []).filter((id) => id !== ruleId);
          return { byUser: { ...state.byUser, [userId]: done ? [...current, ruleId] : current } };
        }),
    }),
    { name: "oz-local-completions", partialize: (state) => ({ byUser: state.byUser }) }
  )
);

export default useLocalCompletionStore;
