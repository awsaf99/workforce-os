import { Layout } from "@/components/Layout";
import { useRecruitment } from "@/hooks/use-recruitment";
import { useOrganization } from "@/hooks/use-organization";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Briefcase, Users, FileText, ChevronRight, MapPin, Clock, Search, Filter } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { cn } from "@/lib/utils";

export default function Recruitment() {
  const [view, setView] = useState<"jobs" | "applicants">("jobs");
  const { jobs, createJob } = useRecruitment();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-display font-bold text-slate-900">Talent Acquisition</h1>
            <p className="text-muted-foreground tracking-tight">Manage your hiring pipeline and open positions</p>
          </div>
          <div className="flex items-center gap-3">
             <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 h-11 px-6 rounded-xl shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 transition-all active:scale-95 font-bold text-sm">
                  <Plus className="h-4 w-4" /> Post New Job
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Post a Job Opening</DialogTitle>
                </DialogHeader>
                <JobForm 
                  onSubmit={(data) => {
                    createJob.mutate(data);
                    setIsDialogOpen(false);
                  }} 
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Tabs value={view} onValueChange={(v: any) => setView(v)} className="w-full">
          <TabsList className="bg-slate-100/50 p-1.5 border border-slate-200/60 rounded-2xl h-14 shadow-sm">
            <TabsTrigger value="jobs" className="rounded-xl gap-2 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-md h-11 px-8 text-xs font-black uppercase tracking-widest transition-all">
              <Briefcase className="w-4 h-4" /> Job Openings
            </TabsTrigger>
            <TabsTrigger value="applicants" className="rounded-xl gap-2 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-md h-11 px-8 text-xs font-black uppercase tracking-widest transition-all">
              <Users className="w-4 h-4" /> All Applicants
            </TabsTrigger>
          </TabsList>

          <TabsContent value="jobs" className="mt-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {jobs.data?.map((job: any) => (
                <JobCard key={job._id} job={job} />
              ))}
              {jobs.data?.length === 0 && (
                <div className="col-span-full py-16 text-center bg-slate-50/30 rounded-[2rem] border border-dashed border-slate-200">
                   <div className="w-16 h-16 rounded-3xl bg-slate-100 flex items-center justify-center mx-auto mb-4 shadow-inner">
                     <Briefcase className="w-8 h-8 text-slate-300" />
                   </div>
                   <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">No open positions</p>
                   <p className="text-xs text-slate-400 mt-2">Create your first job posting to start hiring</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="applicants" className="mt-6">
             <ApplicantList />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}

function JobCard({ job }: { job: any }) {
  return (
    <Card className="bg-white hover:-translate-y-2 transition-all duration-300 border border-slate-100 rounded-[2rem] overflow-hidden group shadow-sm hover:shadow-2xl hover:shadow-slate-200/40">
      <CardHeader className="p-8 pb-4">
        <div className="flex items-start justify-between mb-4">
          <Badge variant="outline" className="text-[9px] uppercase font-black px-3 py-1 border-transparent rounded-full bg-emerald-50 text-emerald-600">
            {job.status}
          </Badge>
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] px-2.5 py-1 rounded-full bg-slate-50">{job.type}</p>
        </div>
        <CardTitle className="text-xl font-bold font-display mt-2 group-hover:text-primary transition-colors leading-tight">{job.title}</CardTitle>
        <CardDescription className="line-clamp-2 mt-3 text-xs leading-relaxed">{job.description}</CardDescription>
      </CardHeader>
      <CardContent className="p-8 pt-4 space-y-5">
        <div className="flex items-center gap-4 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50">
            <MapPin className="w-3.5 h-3.5 text-primary" /> {job.location || 'Remote'}
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 font-mono text-[10px]">
             {job.salaryRange || 'TBD'}
          </div>
        </div>
        <Button variant="secondary" className="w-full justify-between group/btn rounded-xl bg-slate-50 hover:bg-slate-100 border-slate-200 h-11 font-bold text-xs uppercase tracking-wider transition-all">
           View Applicants <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
        </Button>
      </CardContent>
    </Card>
  );
}

function JobForm({ onSubmit }: { onSubmit: (data: any) => void }) {
  const { departments } = useOrganization();
  const form = useForm({
    defaultValues: {
      title: "",
      description: "",
      departmentId: "",
      location: "",
      type: "full-time",
      salaryRange: "",
    }
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Job Title</FormLabel>
              <FormControl><Input placeholder="Senior Frontend Engineer" {...field} /></FormControl>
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
              <FormControl><Textarea placeholder="Core responsibilities..." className="min-h-[100px]" {...field} /></FormControl>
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
                  <FormControl><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger></FormControl>
                  <SelectContent>
                    {departments?.map((dep: any) => (
                      <SelectItem key={dep._id} value={dep._id}>{dep.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="full-time">Full-time</SelectItem>
                    <SelectItem value="part-time">Part-time</SelectItem>
                    <SelectItem value="remote">Remote</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Button type="submit" className="w-full">Publish Opening</Button>
      </form>
    </Form>
  );
}

function ApplicantList() {
  const { applicants } = useRecruitment();
  const allApplicants = applicants();

  return (
    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/20 overflow-hidden transition-all hover:shadow-2xl hover:shadow-slate-200/30">
       <div className="px-8 py-6 bg-slate-50/30 border-b border-slate-100 flex items-center justify-between">
          <div className="relative w-80 group">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
             <Input placeholder="Search applicants..." className="h-12 pl-12 pr-4 bg-white border-slate-200/60 rounded-2xl text-sm focus:ring-4 focus:ring-primary/5 transition-all shadow-sm" />
          </div>
          <Button variant="outline" size="sm" className="gap-2 h-11 px-5 text-xs font-bold uppercase tracking-wider border-slate-200 hover:bg-white rounded-xl transition-all">
             <Filter className="w-4 h-4 text-primary" /> Filter Stages
          </Button>
       </div>
       <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50">
              <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Candidate</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Job Position</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Status</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Applied</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Action</th>
            </tr>
          </thead>
          <tbody>
             {allApplicants.data?.map((app: any) => (
               <tr key={app._id} className="border-b border-slate-100 hover:bg-slate-50/80 transition-all group">
                  <td className="px-8 py-5">
                     <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-2xl bg-slate-900 border-2 border-white shadow-sm flex items-center justify-center font-bold text-sm text-white overflow-hidden transition-transform group-hover:scale-105">
                           {app.firstName[0]}{app.lastName[0]}
                        </div>
                        <div className="space-y-0.5">
                           <p className="text-sm font-bold text-slate-900">{app.firstName} {app.lastName}</p>
                           <p className="text-[10px] text-slate-400 font-medium">{app.email}</p>
                        </div>
                     </div>
                  </td>
                  <td className="px-8 py-5">
                     <p className="text-xs font-bold text-slate-600">{app.jobId?.title}</p>
                  </td>
                  <td className="px-8 py-5">
                     <Badge variant="outline" className={cn("text-[9px] uppercase font-black py-1 px-3 border-transparent rounded-full", {
                        "bg-orange-50 text-orange-600": app.status === "screening",
                        "bg-primary/5 text-primary": app.status === "interview",
                        "bg-emerald-50 text-emerald-600": app.status === "hired",
                        "bg-red-50 text-red-600": app.status === "rejected",
                        "bg-slate-100 text-slate-600": app.status === "applied"
                     })}>
                        {app.status}
                     </Badge>
                  </td>
                  <td className="px-8 py-5 text-xs text-slate-400 font-medium">
                     {new Date(app.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-8 py-5">
                     <Button variant="ghost" size="sm" className="h-10 px-4 text-[10px] uppercase font-black tracking-wider hover:bg-primary/10 hover:text-primary rounded-xl transition-all">
                        View Profile
                     </Button>
                  </td>
               </tr>
             ))}
             {allApplicants.data?.length === 0 && (
                <tr>
                   <td colSpan={5} className="p-16 text-center">
                      <div className="max-w-[240px] mx-auto space-y-4 py-8">
                        <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center mx-auto shadow-inner">
                          <Users className="w-8 h-8 text-slate-200" />
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">No applicants yet</p>
                        <p className="text-xs text-slate-400 leading-relaxed">Applications will appear here once candidates start applying</p>
                      </div>
                   </td>
                </tr>
             )}
          </tbody>
       </table>
    </div>
  );
}
