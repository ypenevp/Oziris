import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: (failureCount, error) =>
        ![400, 401, 403, 404].includes(error?.status) && failureCount < 2,
    },
  },
});
