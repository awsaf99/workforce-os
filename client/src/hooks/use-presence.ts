import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function usePresence() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const workforceSummary = useQuery({
    queryKey: ["/api/presence/summary"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/presence/summary");
      const json = await res.json();
      return json.data;
    }
  });

  const updateStatus = useMutation({
    mutationFn: async ({ employeeId, status }: { employeeId: string; status: string }) => {
      const res = await apiRequest("PATCH", "/api/presence/status", { employeeId, status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/presence/summary"] });
      // Also invalidate employees list to show updated status badges
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      toast({ title: "Status Updated", description: "Your current status has been updated." });
    }
  });

  return {
    workforceSummary,
    updateStatus
  };
}
