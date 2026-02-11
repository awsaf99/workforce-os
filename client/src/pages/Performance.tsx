import { useAuth } from "@/hooks/use-auth";
import { useEmployees } from "@/hooks/use-employees";
import { usePerformanceReviews, usePerformanceTrends, usePerformanceActions } from "@/hooks/use-performance";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Star, TrendingUp, Award, Target, Plus, Loader2, ChevronRight, UserCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPerformanceReviewSchema, type InsertPerformanceReview } from "@shared/schema";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

export default function Performance() {
  const { user } = useAuth();
  const { employees } = useEmployees();
  const employee = employees?.find((emp: any) => (typeof emp.userId === 'string' ? emp.userId === user?.id : emp.userId?._id === user?.id));
  const employeeId = employee?._id;

  const { data: reviews, isLoading: isLoadingReviews } = usePerformanceReviews(user?.role === "employee" ? { employeeId } : {});
  const { data: trends } = usePerformanceTrends(employeeId);
  const { createReview, isCreating } = usePerformanceActions();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<any>(null);

  const isAdminOrHR = user?.role === "admin" || user?.role === "hr";

  const chartData = trends?.map((t: any) => ({
    period: t.period,
    productivity: t.metrics.productivity,
    communication: t.metrics.communication,
    teamwork: t.metrics.teamwork,
    reliability: t.metrics.reliability,
    average: (t.metrics.productivity + t.metrics.communication + t.metrics.teamwork + t.metrics.reliability) / 4
  }));

  const growth = chartData && chartData.length >= 2
    ? ((chartData[chartData.length - 1].average - chartData[chartData.length - 2].average) / chartData[chartData.length - 2].average) * 100
    : 0;

  const latestReview = reviews?.find((r: any) => r.type === "manager" && r.status === "finalized");
  const radarData = latestReview ? [
    { subject: 'Productivity', A: latestReview.metrics.productivity, fullMark: 5 },
    { subject: 'Communication', A: latestReview.metrics.communication, fullMark: 5 },
    { subject: 'Teamwork', A: latestReview.metrics.teamwork, fullMark: 5 },
    { subject: 'Reliability', A: latestReview.metrics.reliability, fullMark: 5 },
  ] : [];

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Performance Management</h1>
          <p className="text-muted-foreground">Track growth, reviews, and self-assessments</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" />
              {isAdminOrHR ? "New Review" : "Self Assessment"}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{isAdminOrHR ? "Create Performance Review" : "Submit Self Assessment"}</DialogTitle>
              <DialogDescription>
                {isAdminOrHR ? "Evaluate an employee's performance for a specific period." : "Reflect on your achievements and areas for improvement."}
              </DialogDescription>
            </DialogHeader>
            <PerformanceForm 
              employees={employees}
              isAdminOrHR={isAdminOrHR}
              currentEmployeeId={employeeId}
              currentUserId={user?.id}
              onSubmit={(data) => {
                createReview(data, {
                  onSuccess: () => setIsDialogOpen(false)
                });
              }}
              isLoading={isCreating}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        {/* Left Column: Stats & Charts */}
        <div className="lg:col-span-2 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard title="Latest Rating" value={latestReview ? (latestReview.metrics.productivity + latestReview.metrics.communication + latestReview.metrics.teamwork + latestReview.metrics.reliability) / 4 : "N/A"} icon={Star} color="text-yellow-500" />
            <StatCard title="Reviews Done" value={reviews?.length || 0} icon={Award} color="text-primary" />
            <StatCard 
              title="Growth" 
              value={growth === 0 ? "N/A" : `${growth >= 0 ? "+" : ""}${growth.toFixed(1)}%`} 
              icon={TrendingUp} 
              color={growth >= 0 ? "text-emerald-500" : "text-red-500"} 
            />
          </div>

          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Performance Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                    <YAxis domain={[0, 5]} axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Line type="monotone" dataKey="average" stroke="#6366f1" strokeWidth={3} dot={{ r: 6, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
            <div className="p-4 border-b border-border bg-secondary/10">
              <h3 className="font-bold">Recent Reviews</h3>
            </div>
            <div className="divide-y divide-border">
              {isLoadingReviews ? (
                <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
              ) : reviews?.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">No reviews found.</div>
              ) : (
                reviews?.map((review: any) => (
                  <div key={review._id} className="p-4 hover:bg-secondary/5 transition-colors flex items-center justify-between group cursor-pointer" onClick={() => setSelectedReview(review)}>
                    <div className="flex items-center gap-4">
                      <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", review.type === 'manager' ? "bg-primary/10 text-primary" : "bg-emerald-100 text-emerald-600")}>
                        {review.type === 'manager' ? <Award className="w-5 h-5" /> : <UserCircle className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="font-medium">{review.period}</p>
                        <p className="text-xs text-muted-foreground capitalize">{review.type} Review • {format(new Date(review.reviewDate), "MMM d, yyyy")}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right hidden md:block">
                        <p className="text-sm font-bold">{(review.metrics.productivity + review.metrics.communication + review.metrics.teamwork + review.metrics.reliability) / 4} / 5</p>
                        <p className="text-[10px] text-muted-foreground uppercase">{review.status}</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Radar Chart & Details */}
        <div className="space-y-8">
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Skill Matrix</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[250px] w-full">
                {radarData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                      <PolarGrid stroke="#e2e8f0" />
                      <PolarAngleAxis dataKey="subject" tick={{fill: '#64748b', fontSize: 10}} />
                      <PolarRadiusAxis angle={30} domain={[0, 5]} tick={false} axisLine={false} />
                      <Radar name="Score" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.6} />
                    </RadarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground text-sm text-center px-4">
                    Complete a manager review to see your skill matrix.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {selectedReview && (
            <Card className="border-primary/20 shadow-lg animate-in slide-in-from-right duration-300">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{selectedReview.period} Details</CardTitle>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setSelectedReview(null)}>×</Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(selectedReview.metrics).map(([key, val]: [string, any]) => (
                    <div key={key} className="p-2 bg-secondary/30 rounded-lg">
                      <p className="text-[10px] text-muted-foreground uppercase">{key}</p>
                      <p className="font-bold">{val} / 5</p>
                    </div>
                  ))}
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Feedback</Label>
                  <p className="text-sm mt-1 bg-secondary/10 p-3 rounded-lg italic">"{selectedReview.feedback}"</p>
                </div>
                {selectedReview.goals && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Goals</Label>
                    <p className="text-sm mt-1">{selectedReview.goals}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
}

function StatCard({ title, value, icon: Icon, color }: any) {
  return (
    <Card className="border-border shadow-sm">
      <CardContent className="p-6 flex items-center gap-4">
        <div className={cn("p-3 rounded-xl bg-secondary/50", color)}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{title}</p>
          <h4 className="text-2xl font-bold">{typeof value === 'number' ? value.toFixed(1) : value}</h4>
        </div>
      </CardContent>
    </Card>
  );
}

function PerformanceForm({ employees, isAdminOrHR, currentEmployeeId, currentUserId, onSubmit, isLoading }: any) {
  const form = useForm<InsertPerformanceReview>({
    resolver: zodResolver(insertPerformanceReviewSchema),
    defaultValues: {
      employeeId: isAdminOrHR ? "" : currentEmployeeId,
      reviewerId: currentUserId,
      type: isAdminOrHR ? "manager" : "self",
      period: "Q1 2024",
      metrics: {
        productivity: 3,
        communication: 3,
        teamwork: 3,
        reliability: 3,
      },
      reviewDate: new Date().toISOString(),
      status: "submitted",
    }
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
      {isAdminOrHR && (
        <div className="space-y-2">
          <Label>Select Employee</Label>
          <Select onValueChange={(val) => form.setValue("employeeId", val)}>
            <SelectTrigger>
              <SelectValue placeholder="Select an employee" />
            </SelectTrigger>
            <SelectContent>
              {employees?.map((emp: any) => (
                <SelectItem key={emp._id} value={emp._id}>{emp.firstName} {emp.lastName}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Review Period</Label>
          <Select onValueChange={(val) => form.setValue("period", val)} defaultValue="Q1 2024">
            <SelectTrigger>
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Q1 2024">Q1 2024</SelectItem>
              <SelectItem value="Q2 2024">Q2 2024</SelectItem>
              <SelectItem value="Annual 2023">Annual 2023</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Review Date</Label>
          <Input type="date" {...form.register("reviewDate")} />
        </div>
      </div>

      <div className="space-y-4">
        <Label className="text-base font-bold">Metrics (1-5)</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {['productivity', 'communication', 'teamwork', 'reliability'].map((metric) => (
            <div key={metric} className="space-y-2">
              <div className="flex justify-between">
                <Label className="capitalize">{metric}</Label>
                <span className="text-xs font-bold text-primary">{form.watch(`metrics.${metric}` as any)} / 5</span>
              </div>
              <Input 
                type="range" 
                min="1" 
                max="5" 
                step="1" 
                {...form.register(`metrics.${metric}` as any, { valueAsNumber: true })} 
                className="h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Feedback & Comments</Label>
        <Textarea {...form.register("feedback")} placeholder="Provide detailed feedback..." className="min-h-[100px]" />
      </div>

      <div className="space-y-2">
        <Label>Goals for Next Period</Label>
        <Textarea {...form.register("goals")} placeholder="What should be achieved next?" />
      </div>

      <div className="flex justify-end pt-4">
        <Button type="submit" className="w-full md:w-auto" disabled={isLoading}>
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          Submit {isAdminOrHR ? "Review" : "Assessment"}
        </Button>
      </div>
    </form>
  );
}
