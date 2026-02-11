import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function useProfile() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: employee, isLoading, error } = useQuery({
    queryKey: ["/api/auth/profile"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/auth/profile");
      const json = await res.json();
      return json.data.employee;
    },
  });

  const updateEmployee = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await apiRequest("PUT", `/api/employees/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/profile"] });
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to update profile",
      });
    },
  });

  return {
    employee,
    isLoading,
    error,
    updateEmployee: updateEmployee.mutate,
    isUpdating: updateEmployee.isPending,
  };
}
