import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { CreateConversationRequest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useConversations(customerId: number) {
  return useQuery({
    queryKey: [api.conversations.list.path, customerId],
    queryFn: async () => {
      const url = buildUrl(api.conversations.list.path, { customerId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch conversations");
      return api.conversations.list.responses[200].parse(await res.json());
    },
    enabled: !!customerId,
  });
}

export function useCreateConversation() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateConversationRequest) => {
      const url = buildUrl(api.conversations.create.path, { customerId: data.customerId });
      const res = await fetch(url, {
        method: api.conversations.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: data.message,
          direction: data.direction,
        }),
      });
      if (!res.ok) throw new Error("Failed to send message");
      return api.conversations.create.responses[201].parse(await res.json());
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.conversations.list.path, variables.customerId] });
      // Also invalidate customer list to update "Last Interaction"
      queryClient.invalidateQueries({ queryKey: [api.customers.list.path] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to log message", variant: "destructive" });
    },
  });
}
