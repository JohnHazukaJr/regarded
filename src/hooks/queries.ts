import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useUserId } from "../auth/useAuth";
import { getProfile, updateProfile, type ProfileChanges } from "../api/profiles";
import {
  createRequest,
  deleteReference,
  listReferences,
  sendRequestEmail,
} from "../api/references";
import { getViewStats } from "../api/views";
import type { NewRequest } from "../api/types";

export function useMyProfile() {
  const userId = useUserId();
  return useQuery({ queryKey: ["profile", userId], queryFn: () => getProfile(userId) });
}

export function useUpdateProfile() {
  const userId = useUserId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (changes: ProfileChanges) => updateProfile(userId, changes),
    onSuccess: (profile) => queryClient.setQueryData(["profile", userId], profile),
  });
}

export function useMyReferences() {
  const userId = useUserId();
  return useQuery({ queryKey: ["references", userId], queryFn: listReferences });
}

export function useCreateRequest() {
  const userId = useUserId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: NewRequest) => createRequest(request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["references", userId] }),
  });
}

export function useDeleteReference() {
  const userId = useUserId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteReference,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["references", userId] }),
  });
}

export function useSendRequestEmail() {
  const userId = useUserId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sendRequestEmail,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["references", userId] }),
  });
}

export function useViewStats() {
  const userId = useUserId();
  return useQuery({ queryKey: ["views", userId], queryFn: getViewStats });
}
