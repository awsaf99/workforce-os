import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  Building2, 
  Users, 
  UserCheck, 
  CreditCard,
  Search,
  CheckCircle2,
  XCircle,
  Shield
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { SuperAdminLayout } from "@/components/SuperAdminLayout";

interface AdminStats {
  totalCompanies: number;
  totalUsers: number;
  totalEmployees: number;
  activeSubscriptions: number;
}

export default function SuperAdminDashboard() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: stats } = useQuery<AdminStats>({
    queryKey: ["/api/superadmin/stats"],
  });

  const { data: companies } = useQuery<any[]>({
    queryKey: ["/api/superadmin/companies"],
  });

  const updateSubMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PATCH", `/api/superadmin/companies/${id}/subscription`, {
        subscriptionStatus: status
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/superadmin/companies"] });
      toast({ title: "Subscription updated successfully" });
    }
  });

  const filteredCompanies = companies?.filter((c: any) => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <SuperAdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Platform Overview</h1>
          <p className="text-slate-400 mt-2">Monitor system health, growth, and subscriptions.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">Total Companies</CardTitle>
              <div className="p-2 bg-indigo-500/10 rounded-lg">
                <Building2 className="h-4 w-4 text-indigo-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats?.totalCompanies || 0}</div>
              <p className="text-xs text-slate-500 mt-1">+12% from last month</p>
            </CardContent>
          </Card>
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">Total Users</CardTitle>
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <Users className="h-4 w-4 text-blue-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats?.totalUsers || 0}</div>
              <p className="text-xs text-slate-500 mt-1">+24% from last month</p>
            </CardContent>
          </Card>
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">Active Subscriptions</CardTitle>
              <div className="p-2 bg-emerald-500/10 rounded-lg">
                <CreditCard className="h-4 w-4 text-emerald-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats?.activeSubscriptions || 0}</div>
              <p className="text-xs text-slate-500 mt-1">+5% from last month</p>
            </CardContent>
          </Card>
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">Total Employees</CardTitle>
              <div className="p-2 bg-purple-500/10 rounded-lg">
                <UserCheck className="h-4 w-4 text-purple-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats?.totalEmployees || 0}</div>
              <p className="text-xs text-slate-500 mt-1">+18% from last month</p>
            </CardContent>
          </Card>
        </div>

        {/* Companies Table */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white">Registered Companies</CardTitle>
                <div className="text-sm text-slate-400 mt-1">Manage tenant access and subscriptions</div>
              </div>
              <div className="relative w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <Input 
                  placeholder="Search companies..." 
                  className="pl-9 bg-slate-950 border-slate-800 text-white placeholder:text-slate-600 focus:border-indigo-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-slate-800 hover:bg-slate-900/50">
                  <TableHead className="text-slate-400">Company</TableHead>
                  <TableHead className="text-slate-400">Slug</TableHead>
                  <TableHead className="text-slate-400">Plan</TableHead>
                  <TableHead className="text-slate-400">Status</TableHead>
                  <TableHead className="text-slate-400">Created At</TableHead>
                  <TableHead className="text-right text-slate-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCompanies?.map((company: any) => (
                  <TableRow key={company._id} className="border-slate-800 hover:bg-slate-800/50">
                    <TableCell className="font-medium flex items-center gap-3">
                      {company.logo ? (
                        <img src={company.logo} className="w-8 h-8 rounded-lg object-cover bg-slate-800" />
                      ) : (
                        <div className="w-8 h-8 bg-indigo-500/20 rounded-lg flex items-center justify-center text-xs font-bold text-indigo-400">
                          {company.name[0]}
                        </div>
                      )}
                      <span className="text-slate-200 font-bold">{company.name}</span>
                    </TableCell>
                    <TableCell className="text-slate-500">{company.slug}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize bg-slate-950 border-slate-700 text-slate-300">
                        {company.planId || "none"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        className={
                          company.subscriptionStatus === "active" 
                            ? "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border-emerald-500/20" 
                            : "bg-slate-800 text-slate-400 border-slate-700"
                        }
                      >
                        {company.subscriptionStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">
                      {new Date(company.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      {company.subscriptionStatus !== "active" ? (
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="text-emerald-500 hover:text-emerald-400 hover:bg-emerald-500/10 h-8"
                          onClick={() => updateSubMutation.mutate({ id: company._id, status: "active" })}
                          disabled={updateSubMutation.isPending}
                        >
                          <CheckCircle2 className="h-4 w-4 mr-1" /> Activate
                        </Button>
                      ) : (
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="text-red-500 hover:text-red-400 hover:bg-red-500/10 h-8"
                          onClick={() => updateSubMutation.mutate({ id: company._id, status: "inactive" })}
                          disabled={updateSubMutation.isPending}
                        >
                          <XCircle className="h-4 w-4 mr-1" /> Deactivate
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </SuperAdminLayout>
  );
}
