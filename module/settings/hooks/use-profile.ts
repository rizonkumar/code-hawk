"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getUserProfile, updateUserProfile } from "../actions";
import { queryKeys } from "@/hooks/query-keys";

export type Profile = Awaited<ReturnType<typeof getUserProfile>>;

export function useProfile() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.profile,
    queryFn: () => getUserProfile(),
    staleTime: 5 * 60_000,
  });

  const mutation = useMutation({
    mutationFn: async (data: { name: string; email: string }) => {
      const result = await updateUserProfile(data);
      if (!result.success) throw new Error(result.error);
      return result.user;
    },
    onSuccess: () => {
      toast.success("Profile saved");
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
    },
    onError: (error) => toast.error(error.message),
  });

  return {
    profile: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    updateProfile: mutation.mutate,
    isUpdating: mutation.isPending,
  };
}
