import { useProjects } from "@/hooks/use-projects";
import { useOrganization } from "@/hooks/use-organization";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, FolderKanban, Users, Calendar, Loader2, Building2, Search } from "lucide-react";
import { CardGridSkeleton } from "@/components/SkeletonLoader";
import { EmptyState } from "@/components/EmptyState";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProjectSchema } from "@shared/schema";
import { Link } from "wouter";
import { format } from "date-fns";

export default function Projects() {
  const { projects, isLoading, createProject } = useProjects();
  const { departments } = useOrganization();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deptFilter, setDeptFilter] = useState("all");

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
              <p className="text-muted-foreground">Manage your team's projects and deliverables</p>
            </div>
          </div>
          <CardGridSkeleton count={6} />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-bold text-slate-900">Project Portfolio</h1>
          <p className="text-muted-foreground tracking-tight">Manage your team's projects and deliverables</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 rounded-[1rem] shadow-lg shadow-primary/20">
              <Plus className="h-4 w-4" /> New Project
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create New Project</DialogTitle>
            </DialogHeader>
            <ProjectForm
              departments={departments}
              onSubmit={(data) => {
                createProject.mutate(data);
                setIsDialogOpen(false);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8 p-6 bg-white rounded-[2rem] border border-slate-100 shadow-lg shadow-slate-200/20">
        <div className="relative flex-1 group">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Search projects..." 
            className="pl-10 bg-slate-50 border-slate-200 rounded-xl focus:border-primary/50 shadow-sm" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full md:w-[150px] bg-slate-50 border-slate-200 rounded-xl text-xs font-bold shadow-sm">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="planning">Planning</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
        <Select value={deptFilter} onValueChange={setDeptFilter}>
          <SelectTrigger className="w-full md:w-[180px] bg-slate-50 border-slate-200 rounded-xl text-xs font-bold shadow-sm">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments?.map((d: any) => (
              <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects?.filter((p: any) => {
          const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
          const matchesStatus = statusFilter === "all" || p.status === statusFilter;
          const matchesDept = deptFilter === "all" || p.departmentId?._id === deptFilter;
          return matchesSearch && matchesStatus && matchesDept;
        }).map((project: any) => (
          <Link key={project._id} href={`/projects/${project._id}`}>
            <Card className="group cursor-pointer hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border-slate-100 overflow-hidden bg-white relative h-full flex flex-col">
              <div className="h-1.5 w-full bg-slate-100">
                <div 
                  className="h-full bg-gradient-to-r from-primary to-indigo-500 transition-all duration-1000" 
                  style={{ width: `${project.progress}%` }} 
                />
              </div>
              <CardHeader className="pb-4 relative">
                 {project.overdueTasks > 0 && (
                   <div className="absolute top-4 right-4 group-hover:scale-110 transition-transform">
                     <Badge variant="destructive" className="text-[10px] h-5 rounded-full px-1.5 animate-pulse font-bold">
                       {project.overdueTasks} Overdue
                     </Badge>
                   </div>
                 )}
                <div className="flex items-start justify-between mb-2">
                  <div className="p-2.5 rounded-xl bg-primary/10 text-primary group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300">
                    <FolderKanban className="h-5 w-5" />
                  </div>
                  <StatusBadge status={project.status} />
                </div>
                <CardTitle className="text-xl font-bold text-slate-900 group-hover:text-primary transition-colors line-clamp-1">{project.name}</CardTitle>
                <CardDescription className="line-clamp-2 min-h-[40px] text-slate-600">{project.description}</CardDescription>
              </CardHeader>
              <CardContent className="pt-0 pb-6 mt-auto">
                <div className="flex items-center justify-between mb-4">
                   <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Progress</span>
                   <span className="text-xs font-bold text-primary">{project.progress}%</span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase text-slate-400">Department</p>
                    <div className="flex items-center gap-1.5 overflow-hidden">
                      <Building2 className="h-3 w-3 text-slate-400" />
                      <span className="text-[11px] font-medium truncate text-slate-700">{project.departmentId?.name || "General"}</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase text-slate-400">Team</p>
                    <div className="flex items-center gap-1.5">
                      <Users className="h-3 w-3 text-slate-400" />
                      <span className="text-[11px] font-medium text-slate-700">{project.teamMembers?.length || 0} Members</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {projects?.length === 0 && (
        <EmptyState 
          icon={FolderKanban}
          title="No projects yet"
          description="Transform your roadmap into reality. Create your first project to start tracking tasks and team progress."
          action={{
            label: "Create Project",
            onClick: () => setIsDialogOpen(true)
          }}
          className="mt-6"
        />
      )}
    </Layout>
  );
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, { label: string; className: string }> = {
    planning: { label: "Planning", className: "bg-blue-100 text-blue-700" },
    active: { label: "Active", className: "bg-green-100 text-green-700" },
    on_hold: { label: "On Hold", className: "bg-yellow-100 text-yellow-700" },
    completed: { label: "Completed", className: "bg-gray-100 text-gray-700" },
    cancelled: { label: "Cancelled", className: "bg-red-100 text-red-700" },
  };

  const variant = variants[status] || variants.planning;
  return <Badge className={variant.className}>{variant.label}</Badge>;
}

function ProjectForm({ departments, onSubmit }: { departments: any[], onSubmit: (data: any) => void }) {
  const form = useForm({
    resolver: zodResolver(insertProjectSchema),
    defaultValues: {
      name: "",
      description: "",
      departmentId: "",
      status: "planning",
      startDate: new Date().toISOString().split("T")[0],
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Project Name</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Website Redesign" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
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
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea {...field} placeholder="Project goals and objectives..." className="min-h-[100px]" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="startDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Start Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="planning">Planning</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="on_hold">On Hold</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Button type="submit" className="w-full">Create Project</Button>
      </form>
    </Form>
  );
}
