import { useAuth } from "@/hooks/use-auth";
import { useEmployees } from "@/hooks/use-employees";
import { useOrganization } from "@/hooks/use-organization";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Search, Loader2, Edit2, Trash2, Mail, Send, Filter, Users as UsersIcon } from "lucide-react";
import { TableSkeleton } from "@/components/SkeletonLoader";
import { EmptyState } from "@/components/EmptyState";
import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEmployeeSchema, insertNoticeSchema, type InsertEmployee, type Employee } from "@shared/schema";
import { Label } from "@/components/ui/label";
import { Redirect } from "wouter";
import { Checkbox } from "@/components/ui/checkbox";
import { useNotices } from "@/hooks/use-notices";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

export default function Employees() {
  const { user } = useAuth();
  const { employees, isLoading, createEmployee, isCreating, updateEmployee, isUpdating, deleteEmployee } = useEmployees();
  const { departments } = useOrganization();
  const { createNotice } = useNotices();

  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [deletingEmployeeId, setDeletingEmployeeId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isNoticeDialogOpen, setIsNoticeDialogOpen] = useState(false);
  const [noticeTarget, setNoticeTarget] = useState<{ type: "individual", ids: string[] } | null>(null);

  if (user && !user.roleId && user.role !== "admin" && user.role !== "hr") {
    return <Redirect to="/" />;
  }

  const filteredEmployees = useMemo(() => {
    return employees?.filter((emp: any) => {
      const matchesSearch = 
        emp.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (emp.departmentId?.name || emp.department || "").toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesDepartment = departmentFilter === "all" || emp.departmentId?._id === departmentFilter || emp.department === departmentFilter;
      
      return matchesSearch && matchesDepartment;
    });
  }, [employees, searchTerm, departmentFilter]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredEmployees?.map((emp: any) => emp.userId) || []);
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (userId: string, checked: boolean) => {
    if (checked) {
      setSelectedIds([...selectedIds, userId]);
    } else {
      setSelectedIds(selectedIds.filter(id => id !== userId));
    }
  };

  const openNoticeDialog = (ids: string[]) => {
    setNoticeTarget({ type: "individual", ids });
    setIsNoticeDialogOpen(true);
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setDeletingEmployeeId(id);
  };

  const confirmDelete = () => {
    if (deletingEmployeeId) {
      deleteEmployee(deletingEmployeeId);
      setDeletingEmployeeId(null);
    }
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-display font-bold text-slate-900">Workforce Directory</h1>
            <p className="text-muted-foreground tracking-tight">Manage and monitor your entire team organization</p>
          </div>
        
          <div className="flex gap-3">
            {selectedIds.length > 0 && (
              <Button variant="outline" className="gap-2 h-11 px-5 rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50 transition-all font-bold text-xs uppercase" onClick={() => openNoticeDialog(selectedIds)}>
                <Send className="w-4 h-4 text-primary" />
                Send Notice ({selectedIds.length})
              </Button>
            )}
            
            <Dialog open={isDialogOpen} onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) setEditingEmployee(null);
            }}>
              <DialogTrigger asChild>
                <Button className="h-11 px-6 rounded-xl shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 transition-all active:scale-95 font-bold text-sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Employee
                </Button>
              </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>{editingEmployee ? "Edit Employee" : "Add New Employee"}</DialogTitle>
                <DialogDescription>
                  {editingEmployee 
                    ? "Update employee details below." 
                    : "Fill in the details below. We'll automatically create a user account and email them their login credentials."}
                </DialogDescription>
              </DialogHeader>
              <EmployeeForm 
                employee={editingEmployee}
                departments={departments}
                onSubmit={(data) => {
                  if (editingEmployee) {
                    updateEmployee({ id: editingEmployee._id, data }, {
                      onSuccess: () => setIsDialogOpen(false)
                    });
                  } else {
                    createEmployee(data, {
                      onSuccess: () => setIsDialogOpen(false)
                    });
                  }
                }}
                isLoading={isCreating || isUpdating}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Dialog open={isNoticeDialogOpen} onOpenChange={setIsNoticeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Targeted Notice</DialogTitle>
            <DialogDescription>
              This notice will be sent to {noticeTarget?.ids.length} selected employees via in-app notification and email.
            </DialogDescription>
          </DialogHeader>
          <NoticeForm 
            onSubmit={(data) => {
              createNotice.mutate({
                ...data,
                targetType: "individual",
                targetIds: noticeTarget?.ids
              });
              setIsNoticeDialogOpen(false);
              setSelectedIds([]);
            }}
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deletingEmployeeId} onOpenChange={(open) => !open && setDeletingEmployeeId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the employee record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/20 overflow-hidden mt-8 transition-all hover:shadow-2xl hover:shadow-slate-200/30">
          <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row items-center gap-6 bg-slate-50/30">
            <div className="relative flex-1 w-full md:max-w-md group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
              <Input 
                placeholder="Search name, email or department..." 
                className="h-12 pl-12 pr-4 bg-white border-slate-200/60 rounded-2xl text-sm focus:ring-4 focus:ring-primary/5 transition-all shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-sm">
                <Filter className="w-4 h-4 text-slate-400" />
              </div>
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="w-full md:w-[220px] h-12 bg-white border-slate-200/60 rounded-2xl text-xs font-bold uppercase tracking-widest text-slate-500 shadow-sm">
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl shadow-2xl border-slate-100">
                  <SelectItem value="all" className="text-xs font-bold uppercase tracking-widest py-3">All Departments</SelectItem>
                  {departments?.map((dept: any) => (
                    <SelectItem key={dept._id} value={dept._id} className="text-xs font-bold uppercase tracking-widest py-3">{dept.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

        {isLoading ? (
          <div className="p-4">
            <TableSkeleton columns={6} rows={8} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow className="border-slate-100">
                  <TableHead className="w-[80px] px-8 h-16">
                    <Checkbox 
                      checked={filteredEmployees?.length > 0 && selectedIds.length === filteredEmployees?.length}
                      onCheckedChange={(checked) => handleSelectAll(!!checked)}
                      className="rounded-md border-slate-300"
                    />
                  </TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-4 h-16">Member Name</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-4 h-16">Department</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-4 h-16">Designation</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-4 h-16">Contact Email</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-4 h-16">Hiring Date</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-8 h-16 text-right">Operation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEmployees?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="p-0 border-none">
                      <EmptyState 
                        icon={UsersIcon}
                        title="No employees found"
                        description={searchTerm || departmentFilter !== 'all' 
                          ? "We couldn't find any employees matching your filters. Try adjusting your search." 
                          : "Your workforce directory is currently empty. Start by adding your first team member."}
                        action={searchTerm || departmentFilter !== 'all' ? undefined : {
                          label: "Add Employee",
                          onClick: () => setIsDialogOpen(true)
                        }}
                        className="rounded-none border-none shadow-none bg-transparent"
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredEmployees?.map((employee: any) => (
                    <TableRow key={employee._id} className="border-slate-100 hover:bg-slate-50/80 transition-all group">
                      <TableCell className="px-8 py-5">
                        <Checkbox 
                          checked={selectedIds.includes(employee.userId)}
                          onCheckedChange={(checked) => handleSelectOne(employee.userId, !!checked)}
                          className="rounded-md border-slate-300 transition-all data-[state=checked]:bg-primary"
                        />
                      </TableCell>
                      <TableCell className="px-4 py-5">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-2xl bg-slate-900 border-2 border-white shadow-sm flex items-center justify-center font-bold text-xs text-white overflow-hidden transition-transform group-hover:scale-105">
                              {employee.firstName[0]}{employee.lastName[0]}
                           </div>
                           <p className="font-bold text-sm text-slate-900">{employee.firstName} {employee.lastName}</p>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-5">
                        <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-primary/5 text-primary border border-primary/10">
                          {employee.departmentId?.name || employee.department || "Unassigned"}
                        </span>
                      </TableCell>
                      <TableCell className="px-4 py-5 text-sm font-medium text-slate-600">{employee.designation}</TableCell>
                      <TableCell className="px-4 py-5 text-xs text-slate-400 font-medium">{employee.email}</TableCell>
                      <TableCell className="px-4 py-5 text-xs text-slate-400 font-medium">{new Date(employee.dateJoined).toLocaleDateString()}</TableCell>
                      <TableCell className="px-8 py-5 text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-10 w-10 text-slate-400 hover:text-primary hover:bg-white hover:border-slate-100 border border-transparent rounded-xl transition-all"
                            onClick={() => openNoticeDialog([employee.userId])}
                            title="Send Message"
                          >
                            <Mail className="h-4.5 w-4.5" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-10 w-10 text-slate-400 hover:text-indigo-600 hover:bg-white hover:border-slate-100 border border-transparent rounded-xl transition-all"
                            onClick={() => handleEdit(employee)}
                            title="Edit Record"
                          >
                            <Edit2 className="h-4.5 w-4.5" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-10 w-10 text-slate-400 hover:text-destructive hover:bg-red-50 hover:border-red-100 border border-transparent rounded-xl transition-all"
                            onClick={() => handleDelete(employee._id)}
                            title="Remove Member"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
      </div>
    </Layout>
  );
}

function EmployeeForm({ employee, departments, onSubmit, isLoading }: { 
  employee?: Employee | null, 
  departments: any[],
  onSubmit: (data: InsertEmployee) => void, 
  isLoading: boolean 
}) {
  const form = useForm<InsertEmployee>({
    resolver: zodResolver(insertEmployeeSchema),
    defaultValues: {
      firstName: employee?.firstName || "",
      lastName: employee?.lastName || "",
      email: employee?.email || "",
      departmentId: employee?.departmentId?._id || employee?.departmentId || "",
      designation: employee?.designation || "",
      dateJoined: employee?.dateJoined ? new Date(employee.dateJoined).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      userId: employee?.userId || "",
    }
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>First Name</FormLabel>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Name</FormLabel>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl><Input type="email" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="departmentId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Department</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {departments?.map((dept: any) => (
                      <SelectItem key={dept._id} value={dept._id}>{dept.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="designation"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Designation</FormLabel>
                <FormControl><Input {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="dateJoined"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Date Joined</FormLabel>
              <FormControl><Input type="date" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {!employee && (
          <div className="bg-primary/10 p-3 rounded-lg flex gap-3 text-xs text-primary">
            <Mail className="w-4 h-4 shrink-0" />
            <p>
              Adding an employee will automatically create a secure user account. 
              The login credentials (username and a temporary password) will be sent to the email provided above.
            </p>
          </div>
        )}

        <div className="flex justify-end pt-4">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            {employee ? "Update Employee" : "Create Employee"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

function NoticeForm({ onSubmit }: { onSubmit: (data: any) => void }) {
  const form = useForm({
    resolver: zodResolver(insertNoticeSchema),
    defaultValues: {
      title: "",
      content: "",
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl><Input {...field} placeholder="Notice Title" /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Message</FormLabel>
              <FormControl><Textarea {...field} placeholder="Type your message here..." className="min-h-[100px]" /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full">Send Notice</Button>
      </form>
    </Form>
  );
}
