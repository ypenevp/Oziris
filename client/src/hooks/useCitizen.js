import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  createCitizenProfile,
  confirmLifeEvent,
  deleteAccount,
  getCitizenProfile,
  getNotificationSettings,
  getRegions,
  getObligations,
  getResult,
  getResults,
  runSimulation,
  setObligationCompleted,
  updateCitizenProfile,
  updateNotificationSettings,
} from "@/services/citizen";
import useCompletionStore from "@/store/CompletionStore";
import useAuthStore from "@/store/AuthStore";

export const citizenKeys = {
  profile: ["citizen", "profile"],
  regions: ["citizen", "regions"],
  notifications: ["citizen", "notifications"],
  derived: ["derived"],
  results: (lang, filters) => ["derived", "results", lang, filters],
  result: (lang, id, eventType) => ["derived", "result", lang, id, eventType ?? null],
  obligations: (lang, range) => ["derived", "obligations", lang, range ?? null],
};

const useLang = () => useTranslation().i18n.language;

export function useCitizenProfile() {
  return useQuery({
    queryKey: citizenKeys.profile,
    queryFn: ({ signal }) => getCitizenProfile({ signal }),
    retry: false,
  });
}

function useProfileMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (profile) => {
      queryClient.setQueryData(citizenKeys.profile, profile);
      queryClient.invalidateQueries({ queryKey: citizenKeys.derived });
    },
  });
}

export const useCreateCitizenProfile = () => useProfileMutation(createCitizenProfile);
export const useUpdateCitizenProfile = () => useProfileMutation(updateCitizenProfile);

export function useRegions() {
  return useQuery({
    queryKey: citizenKeys.regions,
    queryFn: ({ signal }) => getRegions({ signal }),
    staleTime: Infinity,
  });
}

export function useResults(filters) {
  const lang = useLang();
  return useQuery({
    queryKey: citizenKeys.results(lang, filters),
    queryFn: ({ signal }) => getResults(filters, { signal }),
  });
}

export function useResult(id, eventType) {
  const lang = useLang();
  return useQuery({
    queryKey: citizenKeys.result(lang, id, eventType),
    queryFn: ({ signal }) => getResult(id, { signal, eventType }),
  });
}

export function useObligations(range) {
  const lang = useLang();
  return useQuery({
    queryKey: citizenKeys.obligations(lang, range),
    queryFn: ({ signal }) => getObligations({ signal, ...range }),
    placeholderData: (previous) => previous,
  });
}

export function useSetObligationCompleted() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ item, completed }) => setObligationCompleted(item, completed),
    onSuccess: (item, variables) => {
      if (variables.completed) useCompletionStore.getState().showCompletion(item);
      return queryClient.invalidateQueries({ queryKey: citizenKeys.derived });
    },
  });
}

export function useSimulation(eventType, enabled) {
  const lang = useLang();
  return useQuery({ queryKey: [...citizenKeys.derived, "simulation", lang, eventType], queryFn: () => runSimulation({ eventType }), enabled });
}


export function useDeleteAccount() {
  const clearSession = useAuthStore((s) => s.clearSession);
  return useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => clearSession(),
  });
}

export const useConfirmLifeEvent = () => useProfileMutation(confirmLifeEvent);

export function useNotificationSettings() {
  return useQuery({ queryKey: citizenKeys.notifications, queryFn: ({ signal }) => getNotificationSettings({ signal }) });
}

export function useUpdateNotificationSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateNotificationSettings,
    onSuccess: (settings) => queryClient.setQueryData(citizenKeys.notifications, settings),
  });
}
