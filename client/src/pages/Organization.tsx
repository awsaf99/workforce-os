import { Link, useLocation } from "wouter";
import { useState } from "react";
import { useOrganization } from "@/hooks/use-organization";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCompanySchema, insertRoleSchema, insertDepartmentSchema, type InsertCompany, type Role } from "@shared/schema";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Plus, Shield, Building2, Palette, Trash2, CheckCircle2, Edit2, CreditCard, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Layout } from "@/components/Layout";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const ALL_PERMISSIONS = [
  "attendance:view", "attendance:manage",
  "leave:request", "leave:view_all", "leave:approve",
  "employee:view", "employee:create", "employee:update", "employee:delete",
  "performance:self", "performance:manage",
  "stats:view", "company:update", "role:manage", "department:manage"
];

// --- Sub-components ---

function BrandingSection({ company, onUpdate }: { company: any, onUpdate: (data: any) => void }) {
  const { toast } = useToast();
  const form = useForm<InsertCompany>({
    resolver: zodResolver(insertCompanySchema),
    defaultValues: company || { name: "", slug: "", logo: "", theme: { primaryColor: "#6366f1" } },
  });

  const watchedColor = form.watch("theme.primaryColor");
  const watchedLogo = form.watch("logo");

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await apiRequest("POST", "/api/upload/image", formData);
      const json = await res.json();
      form.setValue("logo", json.data.url);
      toast({ title: "Success", description: "Logo uploaded successfully" });
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to upload logo" });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <Card>
        <CardHeader>
          <CardTitle>Company Branding</CardTitle>
          <CardDescription>Customize how your workspace looks.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onUpdate)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Name</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="space-y-4">
                <FormLabel>Company Logo</FormLabel>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-lg border-2 border-dashed border-border flex items-center justify-center overflow-hidden bg-secondary/30">
                    {watchedLogo ? (
                      <img src={watchedLogo} alt="Logo" className="w-full h-full object-contain" />
                    ) : (
                      <Building2 className="w-8 h-8 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1">
                    <Input type="file" accept="image/*" onChange={handleLogoUpload} className="cursor-pointer" />
                    <p className="text-[10px] text-muted-foreground mt-1">Recommended: Square PNG/SVG, max 2MB</p>
                  </div>
                </div>
              </div>

              <FormField
                control={form.control}
                name="theme.primaryColor"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Primary Brand Color</FormLabel>
                    <div className="flex gap-3 items-center">
                      <FormControl>
                        <div className="relative w-12 h-10 rounded-lg overflow-hidden border border-border">
                          <Input 
                            type="color" 
                            {...field} 
                            className="absolute inset-0 w-[150%] h-[150%] -translate-x-1/4 -translate-y-1/4 cursor-pointer" 
                          />
                        </div>
                      </FormControl>
                      <span className="text-sm font-mono font-medium uppercase">{field.value}</span>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full">Save Branding Changes</Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card className="bg-secondary/10 border-dashed">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Live Preview</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center p-12">
          <div className="w-full max-w-sm bg-card rounded-2xl shadow-2xl border border-border overflow-hidden">
            <div className="p-4 border-b border-border flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-primary flex items-center justify-center text-[10px] text-primary-foreground font-bold" style={{ backgroundColor: watchedColor }}>
                {watchedLogo ? <img src={watchedLogo} alt="L" className="w-full h-full object-contain" /> : (form.getValues("name")?.[0] || "W")}
              </div>
              <span className="text-sm font-bold">{form.getValues("name") || "Workforce Pro"}</span>
            </div>
            <div className="p-6 space-y-4">
              <div className="h-4 w-2/3 bg-secondary rounded" />
              <div className="h-20 w-full bg-secondary/50 rounded-xl flex items-center justify-center">
                <Button size="sm" style={{ backgroundColor: watchedColor }}>Action Button</Button>
              </div>
              <div className="space-y-2">
                <div className="h-2 w-full bg-secondary rounded" />
                <div className="h-2 w-5/6 bg-secondary rounded" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function RolesSection({ roles, onCreate, onUpdate, onDelete }: { 
  roles: any[], 
  onCreate: (data: any) => void,
  onUpdate: (id: string, data: any) => void,
  onDelete: (id: string) => void
}) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<any>(null);
  const form = useForm<{ name: string; permissions: string[] }>({
    resolver: zodResolver(insertRoleSchema),
    defaultValues: { name: "", permissions: [] },
  });

  const onSubmit = (data: any) => {
    if (editingRole) {
      onUpdate(editingRole._id, data);
    } else {
      onCreate(data);
    }
    setIsDialogOpen(false);
    setEditingRole(null);
    form.reset();
  };

  const handleEdit = (role: any) => {
    setEditingRole(role);
    form.reset({
      name: role.name,
      permissions: role.permissions
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this role?")) {
      onDelete(id);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setEditingRole(null);
            form.reset({ name: "", permissions: [] });
          }
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> Create Role</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>{editingRole ? "Edit Role" : "Create New Role"}</DialogTitle></DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Role Name</FormLabel>
                      <FormControl><Input {...field} placeholder="e.g. Project Manager" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="space-y-4">
                  <FormLabel>Permissions</FormLabel>
                  <div className="grid grid-cols-2 gap-4 max-h-[40vh] overflow-y-auto pr-2">
                    {ALL_PERMISSIONS.map((permission) => (
                      <FormField
                        key={permission}
                        control={form.control}
                        name="permissions"
                        render={({ field }) => (
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(permission)}
                                onCheckedChange={(checked) => {
                                  const current = field.value || [];
                                  return checked
                                    ? field.onChange([...current, permission])
                                    : field.onChange(current.filter((p: string) => p !== permission));
                                }}
                              />
                            </FormControl>
                            <FormLabel className="font-normal capitalize cursor-pointer">
                              {permission.replace(":", " ")}
                            </FormLabel>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                </div>
                <Button type="submit" className="w-full">{editingRole ? "Update Role" : "Create Role"}</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.isArray(roles) && roles.map((role) => (
          <Card key={role._id} className="group relative overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{role.name}</CardTitle>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(role)}>
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(role._id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <Badge variant="secondary" className="w-fit">{role.permissions.length} Permissions</Badge>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1">
                {role.permissions.slice(0, 5).map((p: string) => (
                  <Badge key={p} variant="outline" className="text-[10px] capitalize">
                    {p.split(":")[1]}
                  </Badge>
                ))}
                {role.permissions.length > 5 && (
                  <span className="text-[10px] text-muted-foreground">+{role.permissions.length - 5} more</span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function SubscriptionSection({ company }: { company: any }) {
  const isSubscriber = company?.subscriptionStatus === "active" || company?.subscriptionStatus === "trialing";
  const { toast } = useToast();
  
  const handleUpgrade = async (priceId: string) => {
    try {
      const res = await apiRequest("POST", "/api/stripe/create-checkout-session", { priceId });
      const { url } = await res.json();
      window.location.href = url;
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "Failed to initiate checkout" });
    }
  };

  const handleBillingPortal = async () => {
    try {
      const res = await apiRequest("POST", "/api/stripe/create-portal-session");
      const { url } = await res.json();
      window.location.href = url;
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Could not open billing portal" });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Lifetime Access Status</CardTitle>
          <CardDescription>Monitor your one-time payment and platform status.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-6 bg-secondary/30 rounded-2xl border border-dashed">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isSubscriber ? 'bg-green-500/10 text-green-500' : 'bg-orange-500/10 text-orange-500'}`}>
                {isSubscriber ? <CheckCircle2 className="h-6 w-6" /> : <Shield className="h-6 w-6" />}
              </div>
              <div>
                <p className="font-bold text-xl capitalize">{company?.planId || "Starter"} Plan</p>
                <p className="text-muted-foreground text-sm uppercase font-medium">{company?.subscriptionStatus || "Inactive"}</p>
              </div>
            </div>
            {!isSubscriber && (
              <Button onClick={() => handleUpgrade("price_pro_placeholder")} className="gap-2">
                <Sparkles className="h-4 w-4" /> Upgrade to Pro
              </Button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border bg-card">
              <p className="text-sm text-muted-foreground mb-1">Billing Interval</p>
              <p className="font-bold">Monthly</p>
            </div>
            <div className="p-4 rounded-xl border bg-card">
              <p className="text-sm text-muted-foreground mb-1">Stripe ID</p>
              <p className="font-mono text-xs truncate max-w-[120px]">{company?.stripeCustomerId || "Not connected"}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-primary text-primary-foreground shadow-2xl shadow-primary/20 border-none">
        <CardHeader>
          <CardTitle>Platform Limits</CardTitle>
          <CardDescription className="text-primary-foreground/70">Based on your current plan.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center py-2 border-b border-white/10">
            <span>Employees</span>
            <span className="font-bold">{company?.planId === 'free' ? '10' : 'Unlimited'}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-white/10">
            <span>Premium Features</span>
            <span className="font-bold">Unlimited</span>
          </div>
          <div className="pt-4">
            <Button 
              variant="secondary" 
              className="w-full font-bold" 
              onClick={handleBillingPortal} 
              disabled={!company?.stripeCustomerId}
            >
              Billing Portal
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function DepartmentsSection({ departments, onCreate, onUpdate, onDelete }: { 
  departments: any[], 
  onCreate: (data: any) => void,
  onUpdate: (id: string, data: any) => void,
  onDelete: (id: string) => void
}) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<any>(null);
  const form = useForm({
    resolver: zodResolver(insertDepartmentSchema),
    defaultValues: { name: "", parentDepartmentId: undefined },
  });

  const onSubmit = (data: any) => {
    if (editingDept) {
      onUpdate(editingDept._id, data);
    } else {
      onCreate(data);
    }
    setIsDialogOpen(false);
    setEditingDept(null);
    form.reset();
  };

  const handleEdit = (e: React.MouseEvent, dept: any) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingDept(dept);
    form.reset({
      name: dept.name,
      parentDepartmentId: dept.parentDepartmentId?._id || dept.parentDepartmentId
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this department?")) {
      onDelete(id);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setEditingDept(null);
            form.reset({ name: "", parentDepartmentId: undefined });
          }
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> Add Department</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editingDept ? "Edit Department" : "Add New Department"}</DialogTitle></DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department Name</FormLabel>
                      <FormControl><Input {...field} placeholder="e.g. Engineering" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="parentDepartmentId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Parent Department (Optional)</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select parent department" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {departments?.filter(d => d._id !== editingDept?._id).map((dept) => (
                            <SelectItem key={dept._id} value={dept._id}>{dept.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full">{editingDept ? "Update Department" : "Add Department"}</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.isArray(departments) && departments.map((dept) => (
          <Link key={dept._id} href={`/departments/${dept._id}`}>
            <Card className="hover:border-primary transition-colors cursor-pointer group">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-primary" />
                    {dept.name}
                  </CardTitle>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8" 
                      onClick={(e) => handleEdit(e, dept)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-destructive" 
                      onClick={(e) => handleDelete(e, dept._id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {dept.parentDepartmentId && (
                  <CardDescription>
                    Sub-department of {departments.find(d => d._id === (dept.parentDepartmentId?._id || dept.parentDepartmentId))?.name}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  Active
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

// --- Main Component ---

export default function Organization() {
  const { 
    company, updateCompany, 
    roles, createRole, updateRole, deleteRole,
    departments, createDepartment, updateDepartment, deleteDepartment 
  } = useOrganization();
  const [activeTab, setActiveTab] = useState("branding");

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Organization Settings</h1>
          <p className="text-muted-foreground">Manage your company branding, roles, and departments.</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="branding" className="flex items-center gap-2">
              <Palette className="h-4 w-4" /> Branding
            </TabsTrigger>
            <TabsTrigger value="roles" className="flex items-center gap-2">
              <Shield className="h-4 w-4" /> Roles & Permissions
            </TabsTrigger>
            <TabsTrigger value="departments" className="flex items-center gap-2">
              <Building2 className="h-4 w-4" /> Departments
            </TabsTrigger>
            <TabsTrigger value="subscription" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" /> Subscription
            </TabsTrigger>
          </TabsList>

          <TabsContent value="branding">
            <BrandingSection company={company} onUpdate={(data) => updateCompany.mutate(data)} />
          </TabsContent>

          <TabsContent value="roles">
            <RolesSection 
              roles={roles} 
              onCreate={(data) => createRole.mutate(data)} 
              onUpdate={(id, data) => updateRole.mutate({ id, data })}
              onDelete={(id) => deleteRole.mutate(id)}
            />
          </TabsContent>


          <TabsContent value="subscription">
            <SubscriptionSection company={company} />
          </TabsContent>

          <TabsContent value="departments">
            <DepartmentsSection 
              departments={departments} 
              onCreate={(data) => createDepartment.mutate(data)} 
              onUpdate={(id, data) => updateDepartment.mutate({ id, data })}
              onDelete={(id) => deleteDepartment.mutate(id)}
            />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
