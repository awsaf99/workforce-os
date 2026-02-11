import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function useRecruitment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const jobs = useQuery({
    queryKey: ["/api/jobs"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/jobs");
      const json = await res.json();
      return json.data.jobs;
    }
  });

  const applicants = (jobId?: string) => useQuery({
    queryKey: ["/api/applicants", { jobId }],
    queryFn: async () => {
      const url = jobId ? `/api/applicants?jobId=${jobId}` : "/api/applicants";
      const res = await apiRequest("GET", url);
      const json = await res.json();
      return json.data.applicants;
    }
  });

  const createJob = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/jobs", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      toast({ title: "Job Posted", description: "Successfully created a new job opening." });
    }
  });

  const updateApplicant = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PATCH", `/api/applicants/${id}`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applicants"] });
    }
  });

  const hire = useMutation({
    mutationFn: async ({ id, employeeData }: { id: string; employeeData: any }) => {
      const res = await apiRequest("POST", `/api/applicants/${id}/hire`, employeeData);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applicants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      toast({ title: "Hired!", description: "Applicant has been successfully hired and converted to an employee." });
    }
  });

  return {
    jobs,
    applicants,
    createJob,
    updateApplicant,
    hire
  };
}
