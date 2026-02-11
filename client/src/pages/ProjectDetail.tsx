import { useParams, useLocation } from "wouter";
import { useProject } from "@/hooks/use-projects";
import { useTasks } from "@/hooks/use-tasks";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Loader2, Calendar, User, MessageSquare, Paperclip, LayoutGrid, Search, List as ListIcon } from "lucide-react";
import { KanbanSkeleton } from "@/components/SkeletonLoader";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTaskSchema, type InsertTask } from "@shared/schema";
import { format } from "date-fns";
import { TaskDetailDialog } from "@/components/projects/TaskDetailDialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export default function ProjectDetail() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const projectId = params.id as string;
  const { project, isLoading: projectLoading } = useProject(projectId);
  const { tasks, isLoading: tasksLoading, createTask, updateStatus, updateTask, addComment, addSubtask, toggleSubtask } = useTasks(projectId);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");

  if (projectLoading || tasksLoading) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="h-20 w-1/3 bg-secondary/50 rounded-2xl animate-pulse" />
          <KanbanSkeleton />
        </div>
      </Layout>
    );
  }

  const tasksByStatus = {
    todo: tasks?.filter((t: any) => t.status === "todo") || [],
    in_progress: tasks?.filter((t: any) => t.status === "in_progress") || [],
    review: tasks?.filter((t: any) => t.status === "review") || [],
    done: tasks?.filter((t: any) => t.status === "done") || [],
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Project Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-display font-bold text-slate-900">{project?.name}</h1>
              <Badge variant="outline" className="capitalize font-bold">{project?.status}</Badge>
            </div>
            <p className="text-slate-600">{project?.description}</p>
          </div>
          <div className="flex items-center gap-3">
            <Tabs value={view} onValueChange={(v: any) => setView(v)} className="w-auto">
              <TabsList>
                <TabsTrigger value="kanban" className="gap-2">
                  <LayoutGrid className="h-4 w-4" /> Kanban
                </TabsTrigger>
                <TabsTrigger value="list" className="gap-2">
                  <ListIcon className="h-4 w-4" /> List
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={() => setLocation(`/chat`)}
            >
              <MessageSquare className="h-4 w-4" /> Project Chat
            </Button>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" /> New Task
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Task</DialogTitle>
                </DialogHeader>
                <TaskForm
                  projectId={projectId}
                  onSubmit={(data) => {
                    createTask.mutate(data);
                    setIsCreateDialogOpen(false);
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {view === "kanban" ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {Object.entries(tasksByStatus).map(([status, statusTasks]) => {
              const filtered = statusTasks.filter((t: any) => {
                const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());
                const matchesPriority = priorityFilter === "all" || t.priority === priorityFilter;
                return matchesSearch && matchesPriority;
              });
              return (
                <KanbanColumn
                  key={status}
                  title={status.replace('_', ' ')}
                  tasks={filtered}
                  status={status}
                  onTaskClick={setSelectedTask}
                />
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-lg shadow-slate-200/20">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="p-4 font-bold uppercase text-[10px] text-slate-400 tracking-widest">Task</th>
                  <th className="p-4 font-bold uppercase text-[10px] text-slate-400 tracking-widest">Status</th>
                  <th className="p-4 font-bold uppercase text-[10px] text-slate-400 tracking-widest">Priority</th>
                  <th className="p-4 font-bold uppercase text-[10px] text-slate-400 tracking-widest">Assignee</th>
                  <th className="p-4 font-bold uppercase text-[10px] text-slate-400 tracking-widest">Due Date</th>
                </tr>
              </thead>
              <tbody>
                {tasks?.filter((t: any) => {
                  const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());
                  const matchesPriority = priorityFilter === "all" || t.priority === priorityFilter;
                  return matchesSearch && matchesPriority;
                }).map((task: any) => (
                  <tr 
                    key={task._id} 
                    className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors group"
                    onClick={() => setSelectedTask(task)}
                  >
                    <td className="p-4">
                      <p className="font-bold text-sm text-slate-900 group-hover:text-primary transition-colors">{task.title}</p>
                      {task.overdue && <Badge variant="destructive" className="text-[8px] h-4 mt-1 font-bold">Overdue</Badge>}
                    </td>
                    <td className="p-4">
                      <Badge variant="secondary" className="capitalize bg-slate-100 text-slate-700 text-[10px] font-bold">
                        {task.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <Badge variant="outline" className="capitalize border-slate-200 text-[10px] font-bold">
                        {task.priority}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
                          {task.assignedTo?.username?.[0].toUpperCase() || '?'}
                        </div>
                        <span className="text-xs text-slate-600 font-medium">{task.assignedTo?.username || 'Unassigned'}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-xs text-slate-500 font-mono font-medium">
                        {task.dueDate ? format(new Date(task.dueDate), "MMM d, yyyy") : '-'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <TaskDetailDialog
          task={selectedTask}
          isOpen={!!selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdate={(data) => updateTask.mutate({ id: selectedTask._id, data })}
          onAddComment={(text) => addComment.mutate({ taskId: selectedTask._id, text })}
          onAddSubtask={(title) => addSubtask.mutate({ taskId: selectedTask._id, title })}
          onToggleSubtask={(subtaskId) => toggleSubtask.mutate({ taskId: selectedTask._id, subtaskId })}
        />
      </div>
    </Layout>
  );
}

function KanbanColumn({
  title,
  tasks,
  status,
  onTaskClick,
}: {
  title: string;
  tasks: any[];
  status: string;
  onTaskClick: (task: any) => void;
}) {
  const statusColors: Record<string, string> = {
    todo: "bg-blue-500",
    in_progress: "bg-yellow-500",
    review: "bg-purple-500",
    done: "bg-green-500",
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${statusColors[status]}`} />
          <h3 className="font-bold text-sm uppercase tracking-wider text-slate-600">{title}</h3>
        </div>
        <Badge variant="secondary" className="rounded-full h-5 w-5 p-0 flex items-center justify-center text-[10px] bg-slate-100 text-slate-700 font-bold">
          {tasks.length}
        </Badge>
      </div>
      <div className="flex flex-col gap-3 min-h-[400px] bg-slate-50/50 p-3 rounded-2xl border border-dashed border-slate-200">
        {tasks.map((task: any) => (
          <TaskCard key={task._id} task={task} onClick={() => onTaskClick(task)} />
        ))}
        {tasks.length === 0 && (
           <div className="flex-1 flex flex-col items-center justify-center text-slate-300 py-8">
             <LayoutGrid className="w-8 h-8 mb-2 opacity-30" />
             <p className="text-[10px] font-bold uppercase tracking-widest">No tasks</p>
           </div>
        )}
      </div>
    </div>
  );
}

function TaskCard({ task, onClick }: { task: any; onClick: () => void }) {
  const priorityColors: Record<string, string> = {
    low: "bg-slate-500/10 text-slate-500 border border-slate-500/20",
    medium: "bg-blue-500/10 text-blue-500 border border-blue-500/20",
    high: "bg-orange-500/10 text-orange-500 border border-orange-500/20",
    urgent: "bg-red-500/10 text-red-500 border border-red-500/20",
  };

  return (
    <Card 
      className="cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-slate-100 bg-white group/card"
      onClick={onClick}
    >
      <CardHeader className="p-4 pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-sm font-bold leading-tight line-clamp-2 text-slate-900 group-hover/card:text-primary transition-colors">{task.title}</CardTitle>
          <Badge className={cn("text-[8px] font-black uppercase px-1.5 py-0 h-4 border-none", priorityColors[task.priority])}>
            {task.priority}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0 space-y-4">
        {task.description && (
          <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">{task.description}</p>
        )}
        
        {task.subtasks?.length > 0 && (
           <div className="space-y-1.5">
             <div className="flex items-center justify-between text-[8px] font-bold uppercase tracking-wider text-slate-400">
               <span>Checklist</span>
               <span>{task.subtasks.filter((s:any) => s.isCompleted).length}/{task.subtasks.length}</span>
             </div>
             <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
               <div 
                 className="h-full bg-primary transition-all duration-500" 
                 style={{ width: `${Math.round((task.subtasks.filter((s:any) => s.isCompleted).length / task.subtasks.length) * 100)}%` }} 
               />
             </div>
           </div>
        )}

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-3 text-[9px] font-bold text-slate-400 uppercase">
            {task.dueDate && (
              <div className={cn("flex items-center gap-1", new Date(task.dueDate) < new Date() && task.status !== 'done' ? "text-red-500" : "")}>
                <Calendar className="h-3 w-3" />
                <span>{format(new Date(task.dueDate), "MMM d")}</span>
              </div>
            )}
            {task.comments?.length > 0 && (
              <div className="flex items-center gap-1">
                <MessageSquare className="h-3 w-3" />
                <span>{task.comments.length}</span>
              </div>
            )}
          </div>
          {task.assignedTo && (
            <div className="w-6 h-6 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-[10px] font-black text-primary shadow-sm">
              {task.assignedTo.username?.substring(0, 2).toUpperCase()}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function TaskForm({ projectId, onSubmit }: { projectId: string; onSubmit: (data: any) => void }) {
  const form = useForm<InsertTask>({
    resolver: zodResolver(insertTaskSchema),
    defaultValues: {
      projectId: projectId,
      title: "",
      description: "",
      status: "todo",
      priority: "medium",
      dueDate: "",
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
              <FormLabel>Task Title</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Implement user authentication" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea {...field} placeholder="Task details..." className="min-h-[80px]" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="priority"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Priority</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="dueDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Due Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Button type="submit" className="w-full">Create Task</Button>
      </form>
    </Form>
  );
}
