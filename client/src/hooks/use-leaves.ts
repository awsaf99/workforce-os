import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertLeaveRequest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useLeaves() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: leaves, isLoading } = useQuery({
    queryKey: [api.leaves.list.path],
    queryFn: async () => {
      const res = await fetch(api.leaves.list.path);
      if (!res.ok) throw new Error("Failed to fetch leaves");
      const json = await res.json();
      return json.data.leaves;
    },
  });

  const requestLeaveMutation = useMutation({
    mutationFn: async (data: InsertLeaveRequest) => {
      const res = await fetch(api.leaves.create.path, {
        method: api.leaves.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to request leave");
      const json = await res.json();
      return json.data.leave;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.leaves.list.path] });
      toast({ title: "Success", description: "Leave request submitted successfully" });
    },
    onError: (err) => {
      toast({ variant: "destructive", title: "Error", description: err.message });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, managerComment }: { id: number; status: 'approved' | 'rejected'; managerComment?: string }) => {
      const url = buildUrl(api.leaves.updateStatus.path, { id });
      const res = await fetch(url, {
        method: api.leaves.updateStatus.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, managerComment }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      const json = await res.json();
      return json.data.leave;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.leaves.list.path] });
      toast({ title: "Updated", description: "Leave request status updated" });
    },
  });

  return {
    leaves,
    isLoading,
    requestLeave: requestLeaveMutation.mutate,
    isRequesting: requestLeaveMutation.isPending,
    updateStatus: updateStatusMutation.mutate,
    isUpdating: updateStatusMutation.isPending,
  };
}
