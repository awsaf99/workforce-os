import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Company, Role, Department } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useOrganization() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Company
  const { data: company, isLoading: isLoadingCompany } = useQuery<Company>({
    queryKey: ["/api/company"],
    queryFn: async () => {
      const res = await fetch("/api/company");
      if (!res.ok) throw new Error("Failed to fetch company");
      const json = await res.json();
      return json.data.company;
    },
  });

  const updateCompany = useMutation({
    mutationFn: async (data: Partial<Company>) => {
      const res = await apiRequest("PATCH", "/api/company", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/company"] });
      toast({ title: "Success", description: "Company settings updated" });
    },
  });

  // Roles
  const { data: roles = [], isLoading: isLoadingRoles } = useQuery<Role[]>({
    queryKey: ["/api/roles"],
    queryFn: async () => {
      const res = await fetch("/api/roles");
      if (!res.ok) throw new Error("Failed to fetch roles");
      const json = await res.json();
      return json.data.roles;
    },
  });

  const createRole = useMutation({
    mutationFn: async (data: Partial<Role>) => {
      const res = await apiRequest("POST", "/api/roles", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/roles"] });
      toast({ title: "Success", description: "Role created" });
    },
  });

  const updateRole = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: Partial<Role> }) => {
      const res = await apiRequest("PATCH", `/api/roles/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/roles"] });
      toast({ title: "Success", description: "Role updated" });
    },
  });

  const deleteRole = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("DELETE", `/api/roles/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/roles"] });
      toast({ title: "Success", description: "Role deleted" });
    },
  });

  // Departments
  const { data: departments = [], isLoading: isLoadingDepartments } = useQuery<Department[]>({
    queryKey: ["/api/departments"],
    queryFn: async () => {
      const res = await fetch("/api/departments");
      if (!res.ok) throw new Error("Failed to fetch departments");
      const json = await res.json();
      return json.data.departments;
    },
  });

  const createDepartment = useMutation({
    mutationFn: async (data: Partial<Department>) => {
      const res = await apiRequest("POST", "/api/departments", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/departments"] });
      toast({ title: "Success", description: "Department created" });
    },
  });

  const updateDepartment = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: Partial<Department> }) => {
      const res = await apiRequest("PATCH", `/api/departments/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/departments"] });
      toast({ title: "Success", description: "Department updated" });
    },
  });

  const deleteDepartment = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("DELETE", `/api/departments/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/departments"] });
      toast({ title: "Success", description: "Department deleted" });
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Error", description: error.message });
    },
  });

  return {
    company,
    isLoadingCompany,
    updateCompany,
    roles,
    isLoadingRoles,
    createRole,
    updateRole,
    deleteRole,
    departments,
    isLoadingDepartments,
    createDepartment,
    updateDepartment,
    deleteDepartment,
  };
}
