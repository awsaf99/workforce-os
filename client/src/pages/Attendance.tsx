import { useAuth } from "@/hooks/use-auth";
import { useAttendance, useAttendanceActions } from "@/hooks/use-attendance";
import { useEmployees } from "@/hooks/use-employees";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/EmptyState";
import { usePresence } from "@/hooks/use-presence";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Globe, UserCheck, Coffee, Zap, Mic, Ban } from "lucide-react";
import { useState } from "react";

export default function Attendance() {
  const { user } = useAuth();
  const { employees, isLoading: isLoadingEmployees } = useEmployees();
  
  const employee = employees?.find((emp: any) => {
    const empUserId = typeof emp.userId === 'string' ? emp.userId : emp.userId?._id;
    return empUserId === user?.id;
  });
  const employeeId = employee?._id;
  
  const { data: attendanceRecords, isLoading: isLoadingAttendance } = useAttendance(employeeId ? { employeeId } : undefined);
  const { checkIn, checkOut, isCheckingIn, isCheckingOut } = useAttendanceActions();
  const { updateStatus } = usePresence();
  
  const [workLocation, setWorkLocation] = useState<"office" | "remote">("office");

  const isLoading = isLoadingEmployees || isLoadingAttendance;

  // Sort by date desc
  const sortedRecords = attendanceRecords?.sort((a: any, b: any) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const today = format(new Date(), "yyyy-MM-dd");
  const todayRecord = attendanceRecords?.find((r: any) => r.date === today);
  const isCheckedIn = !!todayRecord?.checkIn && !todayRecord?.checkOut;
  const isCheckedOut = !!todayRecord?.checkOut;

  const safeFormat = (dateStr: string | undefined, formatStr: string, fallback: string = "--:--") => {
    if (!dateStr) return fallback;
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return fallback;
      return format(date, formatStr);
    } catch (e) {
      return fallback;
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-2 mb-8">
        <h1 className="text-3xl font-display font-bold text-slate-900">Attendance Tracker</h1>
        <p className="text-muted-foreground tracking-tight">Track your work hours and history</p>
      </div>

      {/* Action Area */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[2rem] p-8 text-white shadow-2xl shadow-slate-900/30 relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-2xl font-bold mb-2 text-white">{format(new Date(), "EEEE, MMMM do")}</h2>
            <p className="text-slate-300 mb-8 font-mono text-lg">{format(new Date(), "h:mm a")}</p>
            
            <div className="flex flex-col gap-6">
              {!isCheckedIn && !isCheckedOut && (
                <div className="space-y-4 max-w-sm">
                  <div className="flex items-center gap-3 p-1 bg-white/10 rounded-xl border border-white/10">
                    <Button 
                      variant="ghost" 
                      className={cn("flex-1 gap-2 rounded-lg transition-all font-bold", workLocation === 'office' ? "bg-white text-slate-900 shadow-xl" : "text-white hover:bg-white/5")}
                      onClick={() => setWorkLocation('office')}
                    >
                      <MapPin className="h-4 w-4" /> Office
                    </Button>
                    <Button 
                      variant="ghost" 
                      className={cn("flex-1 gap-2 rounded-lg transition-all font-bold", workLocation === 'remote' ? "bg-white text-slate-900 shadow-xl" : "text-white hover:bg-white/5")}
                      onClick={() => setWorkLocation('remote')}
                    >
                      <Globe className="h-4 w-4" /> Remote
                    </Button>
                  </div>
                  
                  <Button 
                    size="lg"
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white border-none text-lg h-14 rounded-xl shadow-lg shadow-emerald-500/30 transition-all hover:scale-[1.02] active:scale-[0.98] font-bold"
                    onClick={() => employeeId && checkIn({ employeeId, workLocation })}
                    disabled={isCheckingIn || !employeeId}
                  >
                    <CheckCircle2 className="mr-2 h-6 w-6" />
                    Check In to {workLocation === 'office' ? "Office" : "Remote"}
                  </Button>
                </div>
              )}

              {isCheckedIn && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold bg-emerald-400/10 w-fit px-3 py-1 rounded-full text-xs uppercase tracking-wider">
                    <Zap className="h-3 w-3 animate-pulse" /> Active at {todayRecord?.workLocation === 'office' ? "Office" : "Remote"}
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'online', label: 'Online', icon: Zap, color: 'bg-emerald-500' },
                      { id: 'away', label: 'Away', icon: Coffee, color: 'bg-yellow-500' },
                      { id: 'meeting', label: 'In Meeting', icon: Mic, color: 'bg-blue-500' },
                      { id: 'busy', label: 'Busy', icon: Ban, color: 'bg-red-500' },
                    ].map(status => (
                      <Button
                        key={status.id}
                        variant="ghost"
                        size="sm"
                        className={cn(
                          "gap-2 bg-white/10 text-white hover:bg-white/20 hover:text-white transition-all font-bold border border-white/10",
                          employee?.currentStatus === status.id && "bg-white text-slate-900 border-white ring-2 ring-white/20 hover:bg-white hover:text-slate-900"
                        )}
                        onClick={() => employeeId && updateStatus.mutate({ employeeId, status: status.id })}
                      >
                         <status.icon className={cn("h-3 w-3 rounded-full p-0.5", employee?.currentStatus === status.id ? "bg-slate-900 text-white" : status.color)} />
                         {status.label}
                      </Button>
                    ))}
                  </div>

                  <Button 
                    size="lg"
                    className="bg-orange-500 hover:bg-orange-600 text-white border-none text-lg px-8 h-14 rounded-xl shadow-lg shadow-orange-500/30 transition-all hover:scale-[1.02] active:scale-[0.98] font-bold"
                    onClick={() => employeeId && todayRecord && checkOut({ id: todayRecord._id, employeeId })}
                    disabled={isCheckingOut || !employeeId || !todayRecord}
                  >
                    <Clock className="mr-2 h-6 w-6" />
                    Check Out
                  </Button>
                </div>
              )}

              {isCheckedOut && (
                <div className="flex items-center gap-3 text-emerald-100 font-bold text-xl bg-white/10 px-6 py-4 rounded-2xl w-fit border border-white/10 shadow-inner">
                  <div className="bg-emerald-500 p-2 rounded-lg">
                    <UserCheck className="w-6 h-6 text-white" />
                  </div>
                  Workday Complete!
                </div>
              )}
            </div>
          </div>
          
          {/* Decorative background circle */}
          <div className="absolute -right-10 -bottom-20 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
        </div>

        <Card className="border-slate-100 shadow-lg shadow-slate-200/20 bg-white">
          <CardHeader>
            <CardTitle className="text-slate-900">Today's Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-600 flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4" /> Check In
              </span>
              <span className="font-mono font-bold text-slate-900">
                {safeFormat(todayRecord?.checkIn, "h:mm a")}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-600 flex items-center gap-2 font-medium">
                <Clock className="w-4 h-4" /> Check Out
              </span>
              <span className="font-mono font-bold text-slate-900">
                {safeFormat(todayRecord?.checkOut, "h:mm a")}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-600 flex items-center gap-2 font-medium">
                <CalendarIcon className="w-4 h-4" /> Status
              </span>
              <span className={cn("font-bold capitalize px-2 py-0.5 rounded text-xs", {
                "bg-emerald-100 text-emerald-600": todayRecord?.status === "present",
                "bg-red-100 text-red-600": todayRecord?.status === "absent",
              })}>
                {todayRecord?.status || "Pending"}
              </span>
            </div>
            {todayRecord?.workLocation && (
               <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-slate-600 flex items-center gap-2 font-medium">
                  <Globe className="w-4 h-4" /> Location
                </span>
                <Badge variant="outline" className="capitalize bg-white shadow-sm border-slate-200 font-bold">
                  {todayRecord?.workLocation}
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* History List */}
      <div className="mt-8">
        <h3 className="text-xl font-bold mb-4 text-slate-900">Recent Activity</h3>
        <div className="space-y-3">
          {sortedRecords?.map((record: any) => (
            <div 
              key={record.id} 
              className="flex items-center justify-between p-4 bg-white rounded-xl border border-slate-100 hover:border-primary/50 hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-4">
                <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", 
                  record.status === 'present' ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"
                )}>
                  <CalendarIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-sm tracking-tight text-slate-900">{safeFormat(record.date, "MMMM do, yyyy", "Unknown Date")}</p>
                    <Badge variant="outline" className="text-[9px] uppercase font-black px-1.5 py-0 h-4 border-slate-200 bg-slate-50">
                      {record.workLocation || 'office'}
                    </Badge>
                  </div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mt-0.5">{record.status}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-slate-700">
                  {safeFormat(record.checkIn, "h:mm a", "-")} 
                  {" → "}
                  {safeFormat(record.checkOut, "h:mm a", "-")}
                </p>
              </div>
            </div>
          ))}
          {(!sortedRecords || sortedRecords.length === 0) && (
            <EmptyState 
              icon={CalendarIcon}
              title="No attendance yet"
              description="Your work history will appear here once you check in for the first time."
              className="py-12"
            />
          )}
        </div>
      </div>
    </Layout>
  );
}
