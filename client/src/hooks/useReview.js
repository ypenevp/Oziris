import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { approveRule, listRules, rejectRule } from "@/services/review";

export const reviewKeys = {
  all: ["admin", "rules"],
  list: (status, page) => ["admin", "rules", status, page],
};

export function useRules(status, page = 0) {
  return useQuery({ queryKey: reviewKeys.list(status, page), queryFn: ({ signal }) => listRules({ status, page }, { signal }) });
}

function useReviewMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reviewKeys.all }),
  });
}

export const useApproveRule = () => useReviewMutation(approveRule);
export const useRejectRule = () => useReviewMutation(rejectRule);
