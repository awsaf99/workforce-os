import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { getApiUrl } from "@/lib/utils";

export function useAttendance(filters?: { employeeId?: string; date?: string }) {
  return useQuery({
    queryKey: [api.attendance.list.path, filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.employeeId) params.append("employeeId", filters.employeeId);
      if (filters?.date) params.append("date", filters.date);

      const path = `${api.attendance.list.path}${params.toString() ? `?${params.toString()}` : ''}`;
      const res = await apiRequest("GET", path);
      const json = await res.json();
      return json.data.records;
    },
  });
}

export function useAttendanceActions() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const checkInMutation = useMutation({
    mutationFn: async ({ employeeId, workLocation }: { employeeId: string; workLocation?: string }) => {
      const res = await apiRequest("POST", api.attendance.checkIn.path, { employeeId, workLocation });
      const json = await res.json();
      return json.data.record;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.attendance.list.path] });
      toast({ title: "Checked In", description: "Your attendance has been recorded." });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Error", description: err.message });
    },
  });

  const checkOutMutation = useMutation({
    mutationFn: async ({ id, employeeId }: { id: string; employeeId: string }) => {
      const url = buildUrl(api.attendance.checkOut.path, { id });
      const res = await apiRequest("PUT", url, { employeeId, checkOut: new Date().toISOString() });
      const json = await res.json();
      return json.data.record;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.attendance.list.path] });
      toast({ title: "Checked Out", description: "Have a good evening!" });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Error", description: err.message });
    },
  });

  return {
    checkIn: checkInMutation.mutate,
    isCheckingIn: checkInMutation.isPending,
    checkOut: checkOutMutation.mutate,
    isCheckingOut: checkOutMutation.isPending,
  };
}
