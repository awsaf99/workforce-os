import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Calendar, User } from "lucide-react";
import { format, differenceInDays } from "date-fns";

export default function ResourcePlanning() {
  const { data: allocations, isLoading } = useQuery<any[]>({
    queryKey: ["/api/resource-allocations"],
  });

  const { data: projects } = useQuery<any[]>({
    queryKey: ["/api/projects"],
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Resource Planning</h1>
          <p className="text-muted-foreground">Track employee allocation across projects</p>
        </div>

        {/* Timeline View */}
        <div className="space-y-4">
          {projects?.map((project: any) => {
            const projectAllocations = allocations?.filter(
              (a: any) => a.projectId._id === project._id
            ) || [];

            if (projectAllocations.length === 0) return null;

            return (
              <Card key={project._id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{project.name}</CardTitle>
                    <Badge variant="secondary">{projectAllocations.length} resources</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {projectAllocations.map((allocation: any) => (
                      <AllocationRow key={allocation._id} allocation={allocation} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {allocations?.length === 0 && (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
              <h3 className="text-lg font-medium">No resource allocations yet</h3>
              <p className="text-sm text-muted-foreground">
                Allocate team members to projects to see the timeline
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}

function AllocationRow({ allocation }: { allocation: any }) {
  const startDate = new Date(allocation.startDate);
  const endDate = allocation.endDate ? new Date(allocation.endDate) : new Date();
  const duration = differenceInDays(endDate, startDate);
  const today = new Date();
  const progress = Math.min(
    100,
    Math.max(0, (differenceInDays(today, startDate) / duration) * 100)
  );

  return (
    <div className="flex items-center gap-4 p-4 border rounded-lg">
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">
            {allocation.employeeId.firstName} {allocation.employeeId.lastName}
          </span>
          <Badge variant="outline" className="ml-auto">
            {allocation.percentage}% allocated
          </Badge>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            <span>{format(startDate, "MMM d, yyyy")}</span>
          </div>
          {allocation.endDate && (
            <>
              <span>→</span>
              <span>{format(endDate, "MMM d, yyyy")}</span>
            </>
          )}
          <span className="ml-auto">{allocation.hoursAllocated}h allocated</span>
        </div>
        {/* Progress bar */}
        <div className="w-full bg-secondary rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
