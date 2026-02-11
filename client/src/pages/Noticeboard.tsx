import { useNotices } from "@/hooks/use-notices";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Megaphone, Plus, Users, User, Building2, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertNoticeSchema } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Layout } from "@/components/Layout";

export default function Noticeboard() {
  const { notices, isLoading, createNotice } = useNotices();
  const { user } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const canManage = user?.roleId?.permissions?.includes("notice:manage") || user?.role === "admin"; 

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const filteredNotices = notices?.filter(notice => 
    notice.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    notice.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Noticeboard</h1>
            <p className="text-muted-foreground">Stay updated with the latest company announcements.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative w-full md:w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search notices..." 
                className="pl-8" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            {canManage && (
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2 whitespace-nowrap">
                    <Plus className="h-4 w-4" /> Create Notice
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Create New Notice</DialogTitle>
                  </DialogHeader>
                  <NoticeForm 
                    onSubmit={(data) => {
                      createNotice.mutate(data);
                      setIsDialogOpen(false);
                    }} 
                  />
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        <div className="grid gap-6">
          {notices?.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Megaphone className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
                <h3 className="text-lg font-medium">No notices yet</h3>
                <p className="text-sm text-muted-foreground">Check back later for updates.</p>
              </CardContent>
            </Card>
          ) : filteredNotices?.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Search className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
                <h3 className="text-lg font-medium">No matches found</h3>
                <p className="text-sm text-muted-foreground">Try adjusting your search terms.</p>
              </CardContent>
            </Card>
          ) : (
            filteredNotices?.map((notice) => (
              <Card key={notice._id} className="overflow-hidden border-l-4 border-l-primary transition-all hover:shadow-md">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <TargetBadge type={notice.targetType} />
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(notice.createdAt), "PPP p")}
                      </span>
                    </div>
                  </div>
                  <CardTitle>{notice.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">{notice.content}</p>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
}

function TargetBadge({ type }: { type: string }) {
  switch (type) {
    case "global":
      return <Badge variant="secondary" className="gap-1"><Users className="h-3 w-3" /> Global</Badge>;
    case "individual":
      return <Badge variant="outline" className="gap-1 text-blue-500 border-blue-200 bg-blue-50"><User className="h-3 w-3" /> Targeted</Badge>;
    case "department":
      return <Badge variant="outline" className="gap-1 text-purple-500 border-purple-200 bg-purple-50"><Building2 className="h-3 w-3" /> Department</Badge>;
    default:
      return <Badge variant="secondary">{type}</Badge>;
  }
}

function NoticeForm({ onSubmit }: { onSubmit: (data: any) => void }) {
  const form = useForm({
    resolver: zodResolver(insertNoticeSchema),
    defaultValues: {
      title: "",
      content: "",
      targetType: "global",
      targetIds: [],
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl><Input {...field} placeholder="Important Update" /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Content</FormLabel>
              <FormControl><Textarea {...field} placeholder="Write your notice here..." className="min-h-[150px]" /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="targetType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Target Audience</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select target" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="global">All Employees</SelectItem>
                  {/* Individual and Department targets will be handled via Employees page for now */}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full">Post Notice</Button>
      </form>
    </Form>
  );
}
