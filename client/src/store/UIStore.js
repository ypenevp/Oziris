import { create } from "zustand";
import { persist } from "zustand/middleware";

const useUIStore = create(
  persist(
    (set) => ({
      theme: "system",
      contrast: "system",
      textScale: 1,
      language: "bg",

      setTheme: (theme) => set({ theme }),
      setContrast: (contrast) => set({ contrast }),
      setTextScale: (textScale) => set({ textScale }),
      setLanguage: (language) => set({ language }),
    }),
    { name: "oz-prefs" }
  )
);

export default useUIStore;
