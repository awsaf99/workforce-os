import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { InsertPerformanceReview } from "@shared/schema";

export function usePerformanceReviews(filters?: any) {
  return useQuery({
    queryKey: ["/api/performance", filters],
    queryFn: async () => {
      const params = new URLSearchParams(filters);
      const url = `/api/performance?${params.toString()}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch performance reviews");
      const json = await res.json();
      return json.data.reviews;
    },
  });
}

export function usePerformanceTrends(employeeId?: string) {
  return useQuery({
    queryKey: ["/api/performance/trends", employeeId],
    queryFn: async () => {
      const url = `/api/performance/trends/${employeeId}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch performance trends");
      const json = await res.json();
      return json.data.trends;
    },
    enabled: !!employeeId,
  });
}

export function usePerformanceActions() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createReviewMutation = useMutation({
    mutationFn: async (data: InsertPerformanceReview) => {
      const res = await fetch("/api/performance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to submit review");
      const json = await res.json();
      return json.data.review;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/performance"] });
      toast({ title: "Success", description: "Performance review submitted" });
    },
    onError: (error) => {
      toast({ variant: "destructive", title: "Error", description: error.message });
    },
  });

  const updateReviewMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertPerformanceReview> }) => {
      const res = await fetch(`/api/performance/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update review");
      const json = await res.json();
      return json.data.review;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/performance"] });
      toast({ title: "Success", description: "Performance review updated" });
    },
    onError: (error) => {
      toast({ variant: "destructive", title: "Error", description: error.message });
    },
  });

  return {
    createReview: createReviewMutation.mutate,
    isCreating: createReviewMutation.isPending,
    updateReview: updateReviewMutation.mutate,
    isUpdating: updateReviewMutation.isPending,
  };
}
