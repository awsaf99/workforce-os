import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function usePayroll() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const payslips = (month: number, year: number) => useQuery({
    queryKey: ["/api/payroll/summary", { month, year }],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/payroll/summary?month=${month}&year=${year}`);
      const json = await res.json();
      return json.data.payslips;
    }
  });

  const myPayslips = useQuery({
    queryKey: ["/api/payroll/my-payslips"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/payroll/my-payslips");
      const json = await res.json();
      return json.data.payslips;
    }
  });

  const generatePayslip = useMutation({
    mutationFn: async (data: { employeeId: string; month: number; year: number }) => {
      const res = await apiRequest("POST", "/api/payroll/generate", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payroll/summary"] });
      toast({ title: "Payslip Generated", description: "Successfully generated draft payslip." });
    }
  });

  const updateSalary = useMutation({
    mutationFn: async ({ employeeId, data }: { employeeId: string; data: any }) => {
      const res = await apiRequest("PUT", `/api/payroll/salary/${employeeId}`, data);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Salary Updated", description: "Employee salary structure updated." });
    }
  });

  return {
    payslips,
    myPayslips,
    generatePayslip,
    updateSalary
  };
}
