import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useStats() {
  return useQuery({
    queryKey: ["/api/stats"],
    queryFn: async () => {
      const res = await fetch("/api/stats");
      if (!res.ok) throw new Error("Failed to fetch stats");
      const json = await res.json();
      return json.data;
    },
  });
}

export function useAttendanceTrends() {
  return useQuery({
    queryKey: ["/api/stats/attendance-trends"],
    queryFn: async () => {
      const res = await fetch("/api/stats/attendance-trends");
      if (!res.ok) throw new Error("Failed to fetch trends");
      const json = await res.json();
      return json.data.trends;
    },
  });
}

export function useEmployeeStats() {
  return useQuery({
    queryKey: ["/api/stats/employee"],
    queryFn: async () => {
      const res = await fetch("/api/stats/employee");
      if (!res.ok) throw new Error("Failed to fetch employee stats");
      const json = await res.json();
      return json.data;
    },
  });
}
