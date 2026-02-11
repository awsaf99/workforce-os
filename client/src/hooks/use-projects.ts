import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Project } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useProjects(departmentId?: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: projects, isLoading } = useQuery<Project[]>({
    queryKey: departmentId ? ["/api/projects", { departmentId }] : ["/api/projects"],
    queryFn: async () => {
      const url = departmentId ? `/api/projects?departmentId=${departmentId}` : "/api/projects";
      const res = await apiRequest("GET", url);
      const json = await res.json();
      return json.data.projects;
    }
  });

  const createProject = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/projects", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({ title: "Success", description: "Project created successfully" });
    },
    onError: (error: Error) => {
      toast({ variant: "destructive", title: "Error", description: error.message });
    },
  });

  const updateProject = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await apiRequest("PATCH", `/api/projects/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({ title: "Success", description: "Project updated successfully" });
    },
  });

  const deleteProject = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("DELETE", `/api/projects/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({ title: "Success", description: "Project deleted successfully" });
    },
  });

  return {
    projects,
    isLoading,
    createProject,
    updateProject,
    deleteProject,
  };
}

export function useProject(id: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: project, isLoading } = useQuery<Project>({
    queryKey: [`/api/projects/${id}`],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/projects/${id}`);
      const json = await res.json();
      return json.data.project;
    },
    enabled: !!id,
  });

  const addMember = useMutation({
    mutationFn: async (userId: string) => {
      const res = await apiRequest("POST", `/api/projects/${id}/members`, { userId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${id}`] });
      toast({ title: "Success", description: "Team member added" });
    },
  });

  const removeMember = useMutation({
    mutationFn: async (userId: string) => {
      const res = await apiRequest("DELETE", `/api/projects/${id}/members`, { userId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${id}`] });
      toast({ title: "Success", description: "Team member removed" });
    },
  });

  return {
    project,
    isLoading,
    addMember,
    removeMember,
  };
}
