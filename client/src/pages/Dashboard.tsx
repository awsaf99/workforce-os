import { useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/Layout";
import { AdminDashboard } from "@/components/dashboard/AdminDashboard";
import { EmployeeDashboard } from "@/components/dashboard/EmployeeDashboard";

export default function Dashboard() {
  const { user } = useAuth();

  const isAdminOrHR = user?.role === "admin" || user?.role === "hr";

  return (
    <Layout>
      <div className="space-y-2 mb-8">
        <h1 className="text-3xl font-display font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user?.username}. Here's what's happening today.
        </p>
      </div>

      {isAdminOrHR ? <AdminDashboard /> : <EmployeeDashboard />}
    </Layout>
  );
}
