import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { InsertLeaveRequest } from "@shared/schema";

export function useLeaves(filters?: any) {
  return useQuery({
    queryKey: [api.leaves.list.path, filters],
    queryFn: async () => {
      const params = new URLSearchParams(filters);
      const url = `${api.leaves.list.path}?${params.toString()}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch leave requests");
      const json = await res.json();
      return json.data.requests;
    },
  });
}

export function useLeaveBalance(employeeId?: string) {
  return useQuery({
    queryKey: ["/api/leaves/balance", employeeId],
    queryFn: async () => {
      const url = `/api/leaves/balance/${employeeId}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch leave balance");
      const json = await res.json();
      return json.data.balance;
    },
    enabled: !!employeeId,
  });
}

export function useLeaveActions() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createLeaveMutation = useMutation({
    mutationFn: async (data: InsertLeaveRequest) => {
      const res = await fetch(api.leaves.create.path, {
        method: api.leaves.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to submit leave request");
      }
      const json = await res.json();
      return json.data.request;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.leaves.list.path] });
      queryClient.invalidateQueries({ queryKey: ["/api/leaves/balance"] });
      toast({ title: "Success", description: "Leave request submitted" });
    },
    onError: (error) => {
      toast({ variant: "destructive", title: "Error", description: error.message });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, managerComment }: { id: string; status: string; managerComment?: string }) => {
      const url = buildUrl(api.leaves.updateStatus.path, { id });
      const res = await fetch(url, {
        method: api.leaves.updateStatus.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, managerComment }),
      });
      if (!res.ok) throw new Error("Failed to update leave status");
      const json = await res.json();
      return json.data.request;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.leaves.list.path] });
      toast({ title: "Success", description: "Leave status updated" });
    },
    onError: (error) => {
      toast({ variant: "destructive", title: "Error", description: error.message });
    },
  });

  return {
    createLeave: createLeaveMutation.mutate,
    isCreating: createLeaveMutation.isPending,
    updateStatus: updateStatusMutation.mutate,
    isUpdating: updateStatusMutation.isPending,
  };
}
