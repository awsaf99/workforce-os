import { useEmployeeStats } from "@/hooks/use-stats";
import { StatsCard } from "@/components/StatsCard";
import { CheckCircle2, Clock, Calendar, Briefcase, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

export function EmployeeDashboard() {
  const { data: stats, isLoading } = useEmployeeStats();

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-40 w-full rounded-[2rem]" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <Skeleton className="h-[400px] w-full rounded-[2rem]" />
          <div className="space-y-8">
            <Skeleton className="h-[200px] w-full rounded-[2rem]" />
            <Skeleton className="h-[200px] w-full rounded-[2rem]" />
          </div>
        </div>
      </div>
    );
  }

  const taskSummary = stats?.taskSummary || { todo: 0, in_progress: 0, review: 0, done: 0, total: 0 };
  const leaveBalance = stats?.leaveBalance || { sick: 0, casual: 0, vacation: 0 };
  const upcomingTasks = stats?.upcomingTasks || [];
  const projects = stats?.projects || [];

  return (
    <div className="space-y-8">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <StatsCard 
          title="Tasks In Progress" 
          value={taskSummary.in_progress} 
          icon={Clock}
          color="primary"
          trend={`${taskSummary.todo} more to start`}
          trendUp={false}
        />
        <StatsCard 
          title="Tasks Completed" 
          value={taskSummary.done} 
          icon={CheckCircle2}
          color="green"
          trend={`${Math.round((taskSummary.done / (taskSummary.total || 1)) * 100)}% completion rate`}
          trendUp={true}
        />
        <StatsCard 
          title="Upcoming Deadlines" 
          value={upcomingTasks.length} 
          icon={Calendar}
          color="orange"
          trend="Next 7 days"
          trendUp={false}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* My Projects */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm transition-all hover:shadow-md">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-xl font-bold font-display">My Projects</h3>
              <p className="text-sm text-slate-400">Active participation</p>
            </div>
            <Link href="/projects">
              <button className="text-xs text-primary font-black uppercase tracking-widest hover:text-primary/70 flex items-center gap-2 pr-2">
                View All <ChevronRight className="w-3 h-3" />
              </button>
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {projects.length > 0 ? projects.map((project: any) => (
              <Link key={project._id} href={`/projects/${project._id}`}>
                <div className="p-6 rounded-2xl bg-slate-50/50 border border-slate-100/60 hover:bg-white hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all cursor-pointer group">
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">{project.name}</h4>
                    <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                      project.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-primary/5 text-primary'
                    }`}>
                      {project.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-1 mb-4 leading-relaxed">{project.description}</p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <Progress value={project.status === 'completed' ? 100 : 45} className="h-1.5 bg-slate-100" />
                    </div>
                    <span className="text-[10px] font-black text-slate-400 min-w-[32px] text-right">
                      {project.status === 'completed' ? '100%' : '45%'}
                    </span>
                  </div>
                </div>
              </Link>
            )) : (
              <div className="text-center py-12 bg-slate-50/30 rounded-2xl border border-dashed border-slate-200">
                <Briefcase className="w-10 h-10 mx-auto mb-3 text-slate-200" />
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No active projects</p>
              </div>
            )}
          </div>
        </div>

        {/* Leave Balance & Upcoming Deadlines */}
        <div className="space-y-8">
          {/* Leave Balance */}
          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
            <h3 className="text-xl font-bold font-display mb-6">Leave Balance</h3>
            <div className="grid grid-cols-3 gap-6">
              <div className="text-center p-4 rounded-2xl bg-primary/5 border border-primary/10">
                <p className="text-3xl font-bold text-primary font-display mb-1">{leaveBalance.sick}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-primary/60">Sick</p>
              </div>
              <div className="text-center p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10">
                <p className="text-3xl font-bold text-indigo-600 font-display mb-1">{leaveBalance.casual}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600/60">Casual</p>
              </div>
              <div className="text-center p-4 rounded-2xl bg-orange-500/5 border border-orange-500/10">
                <p className="text-3xl font-bold text-orange-600 font-display mb-1">{leaveBalance.vacation}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-orange-600/60">Vacation</p>
              </div>
            </div>
          </div>

          {/* Upcoming Deadlines */}
          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
            <h3 className="text-xl font-bold font-display mb-6">Upcoming Deadlines</h3>
            <div className="space-y-3">
              {upcomingTasks.length > 0 ? upcomingTasks.map((task: any) => (
                <div key={task._id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 border border-slate-100 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`w-2.5 h-2.5 rounded-full shadow-sm ring-4 ring-white ${
                      task.priority === 'urgent' ? 'bg-red-500' : 
                      task.priority === 'high' ? 'bg-orange-500' : 'bg-primary'
                    }`} />
                    <div>
                      <p className="text-sm font-bold text-slate-900">{task.title}</p>
                      <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5 mt-1">
                        <Calendar className="w-3 h-3" />
                        DUE {format(new Date(task.dueDate), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full border-transparent ${
                    task.priority === 'urgent' ? 'bg-red-50 text-red-600' : 
                    task.priority === 'high' ? 'bg-orange-50 text-orange-600' : 'bg-primary/5 text-primary'
                  }`}>
                    {task.priority}
                  </Badge>
                </div>
              )) : (
                <div className="text-center py-8 bg-slate-50/30 rounded-2xl border border-dashed border-slate-200">
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No deadlines today</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
