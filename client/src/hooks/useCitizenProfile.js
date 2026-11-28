import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAuthStore from "@/store/AuthStore";
import { profileKeys } from "@/hooks/useProfile";
import { emptyCitizenProfile } from "@/mocks/citizenProfile";

export const citizenProfileKeys = {
  me: (accountId) => ["citizenProfile", "me", accountId],
};

// Replace the preview query/mutation with the agreed API service once available.
// AuthStore already clears this in-memory cache when the user logs out.
export function useCitizenProfile(accountId) {
  return useQuery({
    queryKey: citizenProfileKeys.me(accountId),
    queryFn: () => ({ ...emptyCitizenProfile }),
    enabled: accountId != null,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

export function useSaveCitizenProfile(accountId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (changes) => ({ ...changes }),
    onSuccess: (changes) => {
      if (!useAuthStore.getState().accessToken || queryClient.getQueryData(profileKeys.me())?.id !== accountId) return;
      queryClient.setQueryData(citizenProfileKeys.me(accountId), (current) => ({ ...current, ...changes }));
    },
  });
}
