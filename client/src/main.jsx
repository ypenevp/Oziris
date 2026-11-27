import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router/dom";
import { queryClient } from "@/lib/queryClient";
import { router } from "@/router";
import useUIStore from "@/store/UIStore";
import applyPrefs from "@/theme/applyPrefs";
import "@/i18n";
import "@/styles/global.css";

applyPrefs(useUIStore.getState());

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>
);
