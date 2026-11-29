import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  correctProtectedFields,
  deactivateUser,
  getCollectionStatus,
  getDocument,
  getDocumentOriginal,
  listDocuments,
  listUsers,
  startCollection,
} from "@/services/admin";

export const adminKeys = {
  all: ["admin"],
  status: ["admin", "data", "status"],
  documents: (page) => ["admin", "data", "documents", page],
  document: (id) => ["admin", "data", "document", id],
  users: (page) => ["admin", "users", page],
};

export function useCollectionStatus() {
  return useQuery({
    queryKey: adminKeys.status,
    queryFn: ({ signal }) => getCollectionStatus({ signal }),
    refetchInterval: (query) => (query.state.data?.state === "RUNNING" ? 3000 : false),
  });
}

export function useStartCollection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: startCollection,
    onSuccess: (status) => {
      queryClient.setQueryData(adminKeys.status, status);
      queryClient.invalidateQueries({ queryKey: ["admin", "data", "documents"] });
    },
  });
}

export function useDocuments(page) {
  return useQuery({ queryKey: adminKeys.documents(page), queryFn: ({ signal }) => listDocuments({ page }, { signal }) });
}

export function useDocument(id) {
  return useQuery({ queryKey: adminKeys.document(id), queryFn: ({ signal }) => getDocument(id, { signal }), enabled: id !== null });
}

export function useDownloadOriginal() {
  return useMutation({ mutationFn: getDocumentOriginal });
}

export function useUsers(page) {
  return useQuery({ queryKey: adminKeys.users(page), queryFn: ({ signal }) => listUsers({ page }, { signal }) });
}

export function useDeactivateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deactivateUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  });
}

export function useCorrectProtectedFields() {
  return useMutation({ mutationFn: correctProtectedFields });
}
