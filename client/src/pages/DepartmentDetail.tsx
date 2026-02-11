import { useRoute, Link } from "wouter";
import { useOrganization } from "@/hooks/use-organization";
import { useEmployees } from "@/hooks/use-employees";
import { useProjects } from "@/hooks/use-projects";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Building2, 
  Users, 
  FolderKanban, 
  ArrowLeft, 
  Loader2,
  Mail,
  Calendar,
  ChevronRight
} from "lucide-react";
import { useMemo } from "react";

export default function DepartmentDetail() {
  const [, params] = useRoute("/departments/:id");
  const departmentId = params?.id;

  const { departments, isLoadingDepartments } = useOrganization();
  const { employees, isLoading: isLoadingEmployees } = useEmployees();
  const { projects, isLoading: isLoadingProjects } = useProjects(departmentId);

  const department = useMemo(() => 
    departments?.find(d => d._id === departmentId),
    [departments, departmentId]
  );

  const deptEmployees = useMemo(() => 
    employees?.filter((emp: any) => 
      emp.departmentId?._id === departmentId || emp.departmentId === departmentId
    ),
    [employees, departmentId]
  );

  if (isLoadingDepartments || isLoadingEmployees || isLoadingProjects) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!department) {
    return (
      <Layout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold">Department not found</h2>
          <Link href="/organization">
            <Button variant="link" className="mt-4">Back to Organization</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center gap-4">
          <Link href="/organization">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2 text-primary mb-1">
              <Building2 className="h-5 w-5" />
              <span className="text-sm font-medium uppercase tracking-wider">Department</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">{department.name}</h1>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Users className="h-4 w-4" /> Total Employees
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{deptEmployees?.length || 0}</div>
            </CardContent>
          </Card>

          <Card className="bg-emerald-50 border-emerald-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <FolderKanban className="h-4 w-4" /> Active Projects
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{projects?.length || 0}</div>
            </CardContent>
          </Card>

          <Card className="bg-blue-50 border-blue-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Calendar className="h-4 w-4" /> Manager
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-semibold">
                {department.managerId?.username || "Not Assigned"}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Employees List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Employees
              </CardTitle>
              <CardDescription>Members of the {department.name} department</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {deptEmployees?.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">No employees assigned to this department.</p>
                ) : (
                  deptEmployees?.map((emp: any) => (
                    <div key={emp._id} className="flex items-center justify-between p-3 rounded-xl hover:bg-secondary/50 transition-colors border border-transparent hover:border-border">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {emp.firstName[0]}{emp.lastName[0]}
                        </div>
                        <div>
                          <p className="font-medium">{emp.firstName} {emp.lastName}</p>
                          <p className="text-xs text-muted-foreground">{emp.designation}</p>
                        </div>
                      </div>
                      <Link href={`/employees`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Projects List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FolderKanban className="h-5 w-5 text-primary" />
                Projects
              </CardTitle>
              <CardDescription>Projects managed by or assigned to this department</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {projects?.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">No projects found for this department.</p>
                ) : (
                  projects?.map((project: any) => (
                    <Link key={project._id} href={`/projects/${project._id}`}>
                      <div className="flex items-center justify-between p-4 rounded-xl border border-border hover:border-primary transition-all cursor-pointer group">
                        <div>
                          <p className="font-bold group-hover:text-primary transition-colors">{project.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="secondary" className="text-[10px] uppercase">
                              {project.status.replace("_", " ")}
                            </Badge>
                            <span className="text-[10px] text-muted-foreground">
                              {new Date(project.startDate).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
