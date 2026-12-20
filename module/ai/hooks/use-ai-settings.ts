"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  deleteProviderApiKey,
  getAiSettings,
  saveProviderApiKey,
  setOllamaBaseUrl,
  testAiConnection,
  updateAiSettings,
} from "@/module/ai/actions/settings";
import type {
  ActionResult,
  AiProviderId,
  AiSettingsView,
  UpdateAiSettingsInput,
} from "@/module/ai/types";
import { queryKeys } from "@/hooks/query-keys";
import { unwrap } from "@/hooks/action-result";

const KEY = queryKeys.aiSettings;

export function useAiSettings() {
  return useQuery<AiSettingsView>({
    queryKey: KEY,
    queryFn: () => getAiSettings(),
    staleTime: 30_000,
  });
}

/** Shared mutation wiring: unwrap ActionResult, toast both outcomes, refresh settings. */
function useSettingsMutation<TVars, TData>(
  fn: (vars: TVars) => Promise<ActionResult<TData>>,
  successMessage: (vars: TVars, data: TData) => string
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (vars: TVars) => unwrap(await fn(vars)),
    onSuccess: (data, vars) => toast.success(successMessage(vars, data)),
    onError: (error) => toast.error(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateAiSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateAiSettingsInput) => unwrap(await updateAiSettings(input)),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: KEY });
      const previous = queryClient.getQueryData<AiSettingsView>(KEY);
      if (previous) {
        queryClient.setQueryData<AiSettingsView>(KEY, {
          ...previous,
          provider: input.provider,
          model: input.model,
          customInstructions:
            input.customInstructions === undefined ? previous.customInstructions : input.customInstructions,
        });
      }
      return { previous };
    },
    onSuccess: (data) => {
      queryClient.setQueryData(KEY, data);
      toast.success("Review settings saved");
    },
    onError: (error, _input, context) => {
      if (context?.previous) queryClient.setQueryData(KEY, context.previous);
      toast.error(error.message);
    },
  });
}

export function useSaveApiKey() {
  return useSettingsMutation(
    ({ provider, apiKey }: { provider: AiProviderId; apiKey: string }) =>
      saveProviderApiKey(provider, apiKey),
    () => "Key saved and encrypted"
  );
}

export function useDeleteApiKey() {
  return useSettingsMutation(
    (provider: AiProviderId) => deleteProviderApiKey(provider),
    () => "Key removed"
  );
}

export function useSetOllamaBaseUrl() {
  return useSettingsMutation(
    (baseUrl: string) => setOllamaBaseUrl(baseUrl),
    () => "Ollama address saved"
  );
}

export function useTestConnection() {
  return useMutation({
    mutationFn: async ({ provider, model }: { provider: AiProviderId; model: string }) =>
      unwrap(await testAiConnection(provider, model)),
    onSuccess: (data) => toast.success(`Connected in ${data.latencyMs}ms`),
    onError: (error) => toast.error(error.message),
  });
}
