import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useAttendance(filters?: { employeeId?: string; date?: string }) {
  return useQuery({
    queryKey: [api.attendance.list.path, filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.employeeId) params.append("employeeId", filters.employeeId);
      if (filters?.date) params.append("date", filters.date);
      
      const url = `${api.attendance.list.path}?${params.toString()}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch attendance");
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
      console.log("Checking in with:", { employeeId, workLocation });
      const res = await fetch(api.attendance.checkIn.path, {
        method: api.attendance.checkIn.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId, workLocation }),
      });
      if (!res.ok) throw new Error("Check-in failed");
      const json = await res.json();
      return json.data.record;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.attendance.list.path] });
      toast({ title: "Checked In", description: "Your attendance has been recorded." });
    },
    onError: (err) => {
      toast({ variant: "destructive", title: "Error", description: err.message });
    },
  });

  const checkOutMutation = useMutation({
    mutationFn: async ({ id, employeeId }: { id: string; employeeId: string }) => {
      const url = buildUrl(api.attendance.checkOut.path, { id });
      const res = await fetch(url, {
        method: api.attendance.checkOut.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId, checkOut: new Date().toISOString() }),
      });
      if (!res.ok) throw new Error("Check-out failed");
      const json = await res.json();
      return json.data.record;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.attendance.list.path] });
      toast({ title: "Checked Out", description: "Have a good evening!" });
    },
    onError: (err) => {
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
