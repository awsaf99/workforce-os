import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";
import { useDocuments, useDocumentActions } from "@/hooks/use-documents";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, Mail, Phone, MapPin, Briefcase, Calendar, Shield, FileText, Upload, Trash2, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEmployeeSchema, type InsertEmployee } from "@shared/schema";
import { useState } from "react";
import { format } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const { user } = useAuth();
  const { employee, updateEmployee, isUpdating } = useProfile();
  const employeeId = employee?._id;

  const { data: documents, isLoading: isLoadingDocs } = useDocuments(employeeId);
  const { uploadDocument, isUploading, deleteDocument, isDeleting } = useDocumentActions();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState("personal");
  
  // Security State
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const form = useForm<InsertEmployee>({
    resolver: zodResolver(insertEmployeeSchema),
    defaultValues: employee ? {
      ...employee,
      dateJoined: format(new Date(employee.dateJoined), "yyyy-MM-dd"),
    } : {}
  });

  const onUpdateProfile = (data: InsertEmployee) => {
    if (employeeId) {
      updateEmployee({ id: employeeId, data });
    }
  };

  const handleUpdatePassword = async () => {
    if (passwords.newPassword !== passwords.confirmPassword) {
      return toast({ variant: "destructive", title: "Error", description: "Passwords do not match" });
    }
    if (passwords.newPassword.length < 6) {
      return toast({ variant: "destructive", title: "Error", description: "New password must be at least 6 characters" });
    }

    setIsUpdatingPassword(true);
    try {
      await apiRequest("PATCH", "/api/auth/password", {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword
      });
      toast({ title: "Success", description: "Password updated successfully" });
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: error.message || "Failed to update password" });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  if (!employee) {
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
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Info */}
        <div className="w-full md:w-80 space-y-6">
          <Card className="overflow-hidden border-none shadow-xl bg-gradient-to-b from-slate-900 to-slate-800 text-white">
            <CardContent className="p-8 text-center">
              <div className="w-24 h-24 rounded-full bg-primary/20 border-4 border-white/10 mx-auto mb-4 flex items-center justify-center overflow-hidden">
                {employee.profilePicture ? (
                  <img src={employee.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-12 h-12 text-primary" />
                )}
              </div>
              <h2 className="text-xl font-bold">{employee.firstName} {employee.lastName}</h2>
              <p className="text-slate-400 text-sm">{employee.designation}</p>
              <div className="mt-4 inline-block px-3 py-1 rounded-full bg-white/10 text-xs font-medium capitalize">
                {user?.role}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-bold">Quick Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span>{employee.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>{employee.phone || "Not provided"}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Briefcase className="w-4 h-4 text-muted-foreground" />
                <span>{employee.department}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span>Joined {format(new Date(employee.dateJoined), "MMM yyyy")}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="bg-secondary/50 p-1 rounded-xl mb-6">
              <TabsTrigger value="personal" className="rounded-lg px-6">Personal Details</TabsTrigger>
              <TabsTrigger value="documents" className="rounded-lg px-6">Documents</TabsTrigger>
              <TabsTrigger value="security" className="rounded-lg px-6">Security</TabsTrigger>
            </TabsList>

            <TabsContent value="personal">
              <Card className="border-border shadow-sm">
                <CardHeader>
                  <CardTitle>Edit Profile</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={form.handleSubmit(onUpdateProfile)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label>First Name</Label>
                        <Input {...form.register("firstName")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Last Name</Label>
                        <Input {...form.register("lastName")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Email Address</Label>
                        <Input type="email" {...form.register("email")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Phone Number</Label>
                        <Input {...form.register("phone")} />
                      </div>
                      <div className="space-y-2">
                        <Label>Department</Label>
                        <Input {...form.register("department")} disabled />
                      </div>
                      <div className="space-y-2">
                        <Label>Designation</Label>
                        <Input {...form.register("designation")} disabled />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-border">
                      <h4 className="font-bold mb-4">Emergency Contact</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                          <Label>Name</Label>
                          <Input {...form.register("emergencyContact.name")} />
                        </div>
                        <div className="space-y-2">
                          <Label>Relationship</Label>
                          <Input {...form.register("emergencyContact.relationship")} />
                        </div>
                        <div className="space-y-2">
                          <Label>Phone</Label>
                          <Input {...form.register("emergencyContact.phone")} />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4">
                      <Button type="submit" disabled={isUpdating}>
                        {isUpdating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                        Save Changes
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="documents">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-border shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Upload className="w-5 h-5 text-primary" />
                      Upload Document
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <DocumentUploadForm 
                      employeeId={employeeId} 
                      onUpload={(data) => uploadDocument(data)}
                      isLoading={isUploading}
                    />
                  </CardContent>
                </Card>

                <Card className="border-border shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg">My Documents</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {isLoadingDocs ? (
                      <div className="flex justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                      </div>
                    ) : documents?.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground border-2 border-dashed border-border rounded-xl">
                        No documents uploaded yet.
                      </div>
                    ) : (
                      documents?.map((doc: any) => (
                        <div key={doc._id} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg group">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-white rounded-md shadow-sm">
                              <FileText className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                              <p className="text-sm font-medium">{doc.name}</p>
                              <p className="text-[10px] text-muted-foreground uppercase">{doc.type}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button size="icon" variant="ghost" className="h-8 w-8" asChild>
                              <a href={doc.url} target="_blank" rel="noreferrer">
                                <Upload className="w-4 h-4 rotate-180" />
                              </a>
                            </Button>
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-8 w-8 text-destructive hover:bg-destructive/10"
                              onClick={() => deleteDocument({ id: doc._id, employeeId })}
                              disabled={isDeleting}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="security">
              <Card className="border-border shadow-sm">
                <CardHeader>
                  <CardTitle>Security Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-secondary/20 rounded-xl">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-white rounded-full shadow-sm">
                        <Shield className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-bold">Two-Factor Authentication</p>
                        <p className="text-sm text-muted-foreground">Add an extra layer of security to your account.</p>
                      </div>
                    </div>
                    <Button variant="outline">Enable</Button>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-bold">Change Password</h4>
                    <div className="space-y-2">
                      <Label>Current Password</Label>
                      <Input 
                        type="password" 
                        value={passwords.currentPassword}
                        onChange={(e) => setPasswords({...passwords, currentPassword: e.target.value})}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>New Password</Label>
                        <Input 
                          type="password" 
                          value={passwords.newPassword}
                          onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Confirm New Password</Label>
                        <Input 
                          type="password" 
                          value={passwords.confirmPassword}
                          onChange={(e) => setPasswords({...passwords, confirmPassword: e.target.value})}
                        />
                      </div>
                    </div>
                    <Button onClick={handleUpdatePassword} disabled={isUpdatingPassword}>
                      {isUpdatingPassword ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                      Update Password
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}

function DocumentUploadForm({ employeeId, onUpload, isLoading }: { employeeId: string, onUpload: (data: any) => void, isLoading: boolean }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("other");
  const [url, setUrl] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpload({
      employeeId,
      name,
      type,
      url,
      uploadedAt: new Date().toISOString()
    });
    setName("");
    setUrl("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Document Name</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Employment Contract" required />
      </div>
      <div className="space-y-2">
        <Label>Document Type</Label>
        <Select onValueChange={setType} defaultValue="other">
          <SelectTrigger>
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="contract">Contract</SelectItem>
            <SelectItem value="id_proof">ID Proof</SelectItem>
            <SelectItem value="certification">Certification</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Document URL (Demo)</Label>
        <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/doc.pdf" required />
      </div>
      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
        Upload Document
      </Button>
    </form>
  );
}
