import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Notice } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useNotices() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: notices = [], isLoading } = useQuery({
    queryKey: ["/api/notices"],
    queryFn: async () => {
      const res = await fetch("/api/notices");
      if (!res.ok) throw new Error("Failed to fetch notices");
      const json = await res.json();
      return json.data.notices;
    },
  });

  const { data: allNotices = [], isLoading: isLoadingAll } = useQuery({
    queryKey: ["/api/notices/all"],
    queryFn: async () => {
      const res = await fetch("/api/notices/all");
      if (!res.ok) throw new Error("Failed to fetch all notices");
      const json = await res.json();
      return json.data.notices;
    },
  });

  const createNotice = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/notices", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notices/all"] });
      toast({ title: "Success", description: "Notice sent successfully" });
    },
    onError: (error: Error) => {
      toast({ 
        variant: "destructive", 
        title: "Error", 
        description: error.message 
      });
    }
  });

  return {
    notices,
    isLoading,
    allNotices,
    isLoadingAll,
    createNotice,
  };
}
