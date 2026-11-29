import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { approveRule, listRules, rejectRule } from "@/services/review";

export const reviewKeys = {
  all: ["admin", "rules"],
  list: (status) => ["admin", "rules", status],
};

export function useRules(status, enabled) {
  return useQuery({ queryKey: reviewKeys.list(status), queryFn: ({ signal }) => listRules({ status }, { signal }), enabled });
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
