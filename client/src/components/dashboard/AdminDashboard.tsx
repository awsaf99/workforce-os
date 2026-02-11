import { useStats, useAttendanceTrends } from "@/hooks/use-stats";
import { StatsCard } from "@/components/StatsCard";
import { Users, UserCheck, Clock } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { usePresence } from "@/hooks/use-presence";
import { Badge } from "@/components/ui/badge";
import { Globe, MapPin, Zap, Coffee, Mic, Ban } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

export function AdminDashboard() {
  const { data: stats, isLoading } = useStats();
  const { data: trends, isLoading: isLoadingTrends } = useAttendanceTrends();
  const { workforceSummary, updateStatus } = usePresence();
  const { data: summary, isLoading: isLoadingSummary } = workforceSummary;

  // If we have real trends data, format it, otherwise use fallback
  const attendanceData = trends?.map((t: any) => ({
    day: t._id.split('-')[1] + '/' + t._id.split('-')[0].slice(2), // Format YYYY-MM to MM/YY
    present: t.presentCount,
    absent: t.totalCount - t.presentCount
  })) || [
    { day: "Jan", present: 45, absent: 2 },
    { day: "Feb", present: 42, absent: 5 },
    { day: "Mar", present: 47, absent: 0 },
  ];

  if (isLoading || isLoadingTrends) {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)}
        </div>
        <Skeleton className="h-[400px] w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <StatsCard 
          title="Total Employees" 
          value={stats?.totalEmployees || 0} 
          icon={Users}
          color="primary"
          trend="+2 this month"
          trendUp={true}
        />
        <StatsCard 
          title="Present Today" 
          value={stats?.presentToday || 0} 
          icon={UserCheck}
          color="green"
          trend={`${Math.round(((stats?.presentToday || 0) / (stats?.totalEmployees || 1)) * 100)}% attendance`}
          trendUp={true}
        />
        <StatsCard 
          title="Pending Leave Requests" 
          value={stats?.pendingLeaves || 0} 
          icon={Clock}
          color="orange"
          trend="Action required"
          trendUp={false}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Weekly Attendance Chart */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm transition-all hover:shadow-md">
          <div className="mb-8">
            <h3 className="text-xl font-bold font-display">Weekly Attendance</h3>
            <p className="text-sm text-slate-400">Overview of employee presence over time</p>
          </div>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceData}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={1} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="day" 
                  stroke="#cbd5e1" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={false} 
                  dy={10}
                />
                <YAxis 
                  stroke="#cbd5e1" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(value) => `${value}`} 
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(59, 130, 246, 0.05)', radius: 8 }}
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: '1px solid #f1f5f9', 
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)',
                    padding: '12px'
                  }}
                />
                <Bar dataKey="present" radius={[6, 6, 0, 0]} fill="url(#barGradient)" barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Workforce Presence Widget */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-bold font-display">Workforce Presence</h3>
              <p className="text-sm text-slate-400">Live activity monitoring</p>
            </div>
            <div className="flex gap-2">
               <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/10 gap-1.5 py-1.5 px-3 rounded-full">
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-[pulse_2s_infinite]" />
                 <span className="text-[10px] font-black">{summary?.online || 0} ONLINE</span>
               </Badge>
            </div>
          </div>

          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl bg-primary/5 border border-primary/10 transition-colors hover:bg-primary/10">
                <div className="flex items-center gap-2 text-primary mb-2">
                  <div className="p-1.5 rounded-lg bg-white shadow-sm">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] uppercase font-black tracking-widest opacity-70">At Office</span>
                </div>
                <p className="text-3xl font-bold font-display">{summary?.activeEmployees?.filter((e:any) => e.workLocation === 'office').length || 0}</p>
              </div>
              <div className="p-6 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 transition-colors hover:bg-indigo-500/10">
                <div className="flex items-center gap-2 text-indigo-500 mb-2">
                  <div className="p-1.5 rounded-lg bg-white shadow-sm">
                    <Globe className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] uppercase font-black tracking-widest opacity-70">Working Remote</span>
                </div>
                <p className="text-3xl font-bold font-display">{summary?.activeEmployees?.filter((e:any) => e.workLocation === 'remote').length || 0}</p>
              </div>
            </div>

            {/* Active Members List */}
            <div className="space-y-4 pt-4">
               <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold uppercase text-slate-400 tracking-[0.2em]">Active Personnel</h4>
                <span className="text-[9px] font-medium text-slate-300">Live Sync Enabled</span>
               </div>
               <div className="space-y-3">
                 {summary?.activeEmployees?.map((emp: any) => (
                   <div key={emp._id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 border border-slate-100 hover:bg-slate-50 hover:border-slate-200 transition-all group">
                      <div className="flex items-center gap-4">
                       <div className="relative">
                         <div className="w-11 h-11 rounded-xl bg-slate-800 flex items-center justify-center font-bold text-sm text-white shadow-lg overflow-hidden ring-2 ring-white transition-transform group-hover:scale-105">
                           {emp.firstName[0]}{emp.lastName[0]}
                         </div>
                         <div className={cn(
                           "absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white",
                           {
                             'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]': emp.currentStatus === 'online',
                             'bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]': emp.currentStatus === 'away',
                             'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]': emp.currentStatus === 'meeting',
                             'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]': emp.currentStatus === 'busy',
                           }
                         )} />
                       </div>
                       <div>
                         <p className="text-sm font-bold text-slate-900">{emp.firstName} {emp.lastName}</p>
                         <p className="text-[10px] text-slate-400 uppercase font-black tracking-wider">{emp.designation}</p>
                       </div>
                     </div>
                     <div className="text-right">
                        <p className="text-[10px] font-bold text-slate-400 mb-1.5 px-2 py-0.5 rounded-full bg-white border border-slate-100 inline-block shadow-sm">
                          {emp.lastActive ? formatDistanceToNow(new Date(emp.lastActive), { addSuffix: true }) : 'Just now'}
                        </p>
                        <div className="flex justify-end">
                           <Badge variant="outline" className="text-[9px] h-5 px-2 py-0 uppercase border-slate-200 text-slate-600 bg-white">
                             {emp.currentStatus}
                           </Badge>
                        </div>
                     </div>
                   </div>
                 ))}
                 {(!summary?.activeEmployees || summary.activeEmployees.length === 0) && (
                   <p className="text-center py-4 text-xs text-muted-foreground italic">No active employees at the moment</p>
                 )}
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
