import { useAuth } from "@/hooks/use-auth";
import { useEmployees } from "@/hooks/use-employees";
import { useLeaves, useLeaveBalance, useLeaveActions } from "@/hooks/use-leave";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar as CalendarIcon, Plus, CheckCircle2, XCircle, Clock, Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertLeaveRequestSchema, type InsertLeaveRequest } from "@shared/schema";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { TableSkeleton } from "@/components/SkeletonLoader";
import { EmptyState } from "@/components/EmptyState";

export default function Leaves() {
  const { user } = useAuth();
  const { employees } = useEmployees();
  const employee = employees?.find((emp: any) => (typeof emp.userId === 'string' ? emp.userId === user?.id : emp.userId?._id === user?.id));
  const employeeId = employee?._id;

  const { data: requests, isLoading: isLoadingRequests } = useLeaves(user?.role === "employee" ? { employeeId } : {});
  const { data: balance, isLoading: isLoadingBalance } = useLeaveBalance(employeeId);
  const { createLeave, isCreating, updateStatus, isUpdating } = useLeaveActions();

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const isAdminOrHR = user?.role === "admin" || user?.role === "hr";

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Leave Management</h1>
          <p className="text-muted-foreground">Track and manage time-off requests</p>
        </div>

        {user?.role === "employee" && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="shadow-lg shadow-primary/20">
                <Plus className="w-4 h-4 mr-2" />
                Request Leave
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Request Leave</DialogTitle>
                <DialogDescription>Submit a new leave request for approval.</DialogDescription>
              </DialogHeader>
              <LeaveForm 
                employeeId={employeeId}
                onSubmit={(data) => {
                  createLeave(data, {
                    onSuccess: () => setIsDialogOpen(false)
                  });
                }}
                isLoading={isCreating}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {user?.role === "employee" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <BalanceCard title="Sick Leave" count={balance?.sick || 0} total={10} color="bg-red-500" />
          <BalanceCard title="Casual Leave" count={balance?.casual || 0} total={12} color="bg-blue-500" />
          <BalanceCard title="Vacation" count={balance?.vacation || 0} total={15} color="bg-emerald-500" />
        </div>
      )}

      <div className="mt-8 bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="font-bold">Leave Requests</h3>
        </div>

        {isLoadingRequests ? (
          <div className="p-4">
            <TableSkeleton columns={isAdminOrHR ? 6 : 5} rows={6} />
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-secondary/30">
              <TableRow>
                {isAdminOrHR && <TableHead>Employee</TableHead>}
                <TableHead>Type</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                {isAdminOrHR && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={isAdminOrHR ? 6 : 5} className="p-0 border-none">
                    <EmptyState 
                      icon={CalendarIcon}
                      title="No leave requests"
                      description={isAdminOrHR 
                        ? "There are currently no pending or historical leave requests for your organization." 
                        : "You haven't submitted any leave requests yet. Use 'Request Leave' to start."}
                      className="rounded-none border-none shadow-none bg-transparent"
                    />
                  </TableCell>
                </TableRow>
              ) : (
                requests?.map((req: any) => (
                  <TableRow key={req._id}>
                    {isAdminOrHR && (
                      <TableCell className="font-medium">
                        {req.employeeId?.firstName} {req.employeeId?.lastName}
                      </TableCell>
                    )}
                    <TableCell className="capitalize">{req.type.replace(/_/g, ' ')}</TableCell>
                    <TableCell>
                      {format(new Date(req.startDate), "MMM d")} - {format(new Date(req.endDate), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">{req.reason}</TableCell>
                    <TableCell>
                      <span className={cn("px-2 py-1 rounded-full text-xs font-medium capitalize", {
                        "bg-yellow-100 text-yellow-700": req.status === "pending",
                        "bg-emerald-100 text-emerald-700": req.status === "approved",
                        "bg-red-100 text-red-700": req.status === "rejected",
                        "bg-blue-100 text-blue-700": req.type === "work_from_home" && req.status === "approved",
                      })}>
                        {req.status}
                      </span>
                    </TableCell>
                    {isAdminOrHR && (
                      <TableCell className="text-right">
                        {req.status === "pending" && (
                          <div className="flex justify-end gap-2">
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                              onClick={() => updateStatus({ id: req._id, status: "approved" })}
                              disabled={isUpdating}
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="text-red-600 border-red-200 hover:bg-red-50"
                              onClick={() => updateStatus({ id: req._id, status: "rejected" })}
                              disabled={isUpdating}
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>
    </Layout>
  );
}

function BalanceCard({ title, count, total, color }: { title: string, count: number, total: number, color: string }) {
  const percentage = (count / total) * 100;
  return (
    <Card className="overflow-hidden premium-border glass-card shadow-lg rounded-3xl">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-sm text-muted-foreground font-medium">{title}</p>
            <h4 className="text-3xl font-bold mt-1">{count} <span className="text-sm font-normal text-muted-foreground">/ {total}</span></h4>
          </div>
          <div className={cn("p-2 rounded-lg text-white", color)}>
            <CalendarIcon className="w-5 h-5" />
          </div>
        </div>
        <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
          <div 
            className={cn("h-full transition-all duration-500", color)} 
            style={{ width: `${percentage}%` }} 
          />
        </div>
      </CardContent>
    </Card>
  );
}

function LeaveForm({ employeeId, onSubmit, isLoading }: { employeeId?: string, onSubmit: (data: InsertLeaveRequest) => void, isLoading: boolean }) {
  const form = useForm<InsertLeaveRequest>({
    resolver: zodResolver(insertLeaveRequestSchema),
    defaultValues: {
      employeeId: employeeId,
      type: "sick",
      status: "pending",
    }
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
      <div className="space-y-2">
        <Label>Leave Type</Label>
        <Select onValueChange={(val) => form.setValue("type", val as any)} defaultValue="sick">
          <SelectTrigger>
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="sick">Sick Leave</SelectItem>
            <SelectItem value="casual">Casual Leave</SelectItem>
            <SelectItem value="vacation">Vacation</SelectItem>
            <SelectItem value="work_from_home">Work from home</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Start Date</Label>
          <Input type="date" {...form.register("startDate")} />
        </div>
        <div className="space-y-2">
          <Label>End Date</Label>
          <Input type="date" {...form.register("endDate")} />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Reason</Label>
        <Textarea {...form.register("reason")} placeholder="Briefly explain the reason for leave..." />
        {form.formState.errors.reason && <p className="text-xs text-destructive">{form.formState.errors.reason.message}</p>}
      </div>

      <div className="flex justify-end pt-4">
        <Button type="submit" disabled={isLoading || !employeeId}>
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          Submit Request
        </Button>
      </div>
    </form>
  );
}
