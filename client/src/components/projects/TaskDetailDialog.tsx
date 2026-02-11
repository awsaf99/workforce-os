import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, Calendar, MessageSquare, Paperclip, Send, CheckCircle2, Circle, Clock, Plus } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { useEmployees } from "@/hooks/use-employees";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

interface TaskDetailDialogProps {
  task: any;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (data: any) => void;
  onAddComment: (text: string) => void;
  onAddSubtask: (title: string) => void;
  onToggleSubtask: (subtaskId: string) => void;
}

export function TaskDetailDialog({ 
  task, 
  isOpen, 
  onClose, 
  onUpdate, 
  onAddComment,
  onAddSubtask,
  onToggleSubtask 
}: TaskDetailDialogProps) {
  const [commentText, setCommentText] = useState("");
  const [newSubtask, setNewSubtask] = useState("");
  const { employees } = useEmployees();

  if (!task) return null;

  const priorityColors: Record<string, string> = {
    low: "bg-slate-500/10 text-slate-500 border-slate-500/20",
    medium: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    high: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    urgent: "bg-red-500/10 text-red-500 border-red-500/20",
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    onAddComment(commentText);
    setCommentText("");
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    onAddSubtask(newSubtask);
    setNewSubtask("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl h-[80vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-2 border-b">
          <div className="flex justify-between items-start pr-8">
            <div className="space-y-1">
              <DialogTitle className="text-2xl font-bold">{task.title}</DialogTitle>
              <div className="flex items-center gap-2">
                <Badge className={priorityColors[task.priority]}>{task.priority}</Badge>
                <span className="text-sm text-muted-foreground">in {task.status.replace('_', ' ')}</span>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex">
          {/* Main Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-8 border-r">
            <section>
              <h4 className="text-[10px] font-bold uppercase text-muted-foreground/60 mb-3 flex items-center gap-2 tracking-widest">
                Description
              </h4>
              <Textarea 
                defaultValue={task.description} 
                onBlur={(e) => onUpdate({ description: e.target.value })}
                placeholder="Add a more detailed description..."
                className="min-h-[100px] bg-slate-900/40 border border-white/5 focus-visible:ring-primary/30 rounded-xl"
              />
            </section>

            <section>
               <div className="flex items-center justify-between mb-4">
                 <h4 className="text-[10px] font-bold uppercase text-muted-foreground/60 flex items-center gap-2 tracking-widest">
                   Checklist
                 </h4>
                 {task.subtasks?.length > 0 && (
                   <span className="text-[10px] font-bold text-primary">
                     {Math.round((task.subtasks.filter((s:any) => s.isCompleted).length / task.subtasks.length) * 100)}% Complete
                   </span>
                 )}
               </div>
               
               <div className="space-y-2 mb-4">
                 {task.subtasks?.map((sub: any) => (
                   <div 
                     key={sub._id} 
                     className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors group cursor-pointer"
                     onClick={() => onToggleSubtask(sub._id)}
                   >
                     {sub.isCompleted ? (
                       <CheckCircle2 className="w-4 h-4 text-green-500" />
                     ) : (
                       <Circle className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                     )}
                     <span className={cn("text-xs transition-colors", sub.isCompleted ? "text-muted-foreground line-through" : "text-white/80")}>
                       {sub.title}
                     </span>
                   </div>
                 ))}
               </div>

               <form onSubmit={handleAddSubtask} className="flex gap-2">
                 <Input 
                   value={newSubtask}
                   onChange={(e) => setNewSubtask(e.target.value)}
                   placeholder="Add a checklist item..."
                   className="h-9 text-xs bg-slate-900/40 border-white/5 rounded-lg"
                 />
                 <Button type="submit" size="sm" variant="ghost" className="h-9 w-9 p-0 rounded-lg hover:bg-primary/20 hover:text-primary">
                    <Plus className="w-4 h-4" />
                 </Button>
               </form>
            </section>

            <section>
              <h4 className="text-[10px] font-bold uppercase text-muted-foreground/60 mb-4 flex items-center gap-2 tracking-widest">
                Activity & History
              </h4>
              <div className="space-y-6">
                <div className="flex gap-3">
                  <Avatar className="w-8 h-8 rounded-lg border border-white/5 shadow-sm">
                    <AvatarFallback className="bg-primary/10 text-primary text-[10px] font-bold">ME</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-2">
                    <Textarea 
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Write a comment..."
                      className="min-h-[80px] text-sm bg-slate-900/40 border border-white/5 focus-visible:ring-primary/30 rounded-xl"
                    />
                    <div className="flex justify-end">
                      <Button size="sm" onClick={handleAddComment} disabled={!commentText.trim()} className="rounded-lg px-4 bg-primary hover:bg-primary/90">
                        <Send className="w-3 h-3 mr-2" /> Post
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-6 pt-2">
                   {/* Merge Comments and ActivityLog for a unified timeline */}
                   {[
                     ...(task.comments || []).map((c: any) => ({ ...c, type: 'comment' })),
                     ...(task.activityLog || []).map((a: any) => ({ ...a, type: 'activity' }))
                   ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((item, idx) => (
                     <div key={idx} className="flex gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                        <Avatar className="w-8 h-8 rounded-lg border border-white/5">
                          <AvatarFallback className="bg-slate-800 text-slate-400 text-[10px] font-bold">
                            {(item.userId?.username || 'U').substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-white/90">{item.userId?.username || 'User'}</span>
                            <span className="text-[9px] font-bold text-muted-foreground/40 uppercase">
                              {format(new Date(item.createdAt), 'MMM dd, p')}
                            </span>
                          </div>
                          {item.type === 'comment' ? (
                            <div className="text-xs bg-white/5 p-3 rounded-xl rounded-tl-none text-white/70 leading-relaxed border border-white/5">
                              {item.text}
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-[11px] text-muted-foreground italic">
                               <Clock className="w-3 h-3" />
                               <span>{item.action.replace('_', ' ')}: {item.details}</span>
                            </div>
                          )}
                        </div>
                     </div>
                   ))}
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="w-64 p-6 bg-accent/10 space-y-6">
            <div>
              <h4 className="text-[10px] font-bold uppercase text-muted-foreground mb-3">Assignee</h4>
              <Select 
                defaultValue={task.assignedTo?._id || task.assignedTo || "unassigned"} 
                onValueChange={(val) => onUpdate({ assignedTo: val === "unassigned" ? null : val })}
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {employees?.map((emp: any) => (
                    <SelectItem key={emp.userId._id} value={emp.userId._id}>
                      {emp.firstName} {emp.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <h4 className="text-[10px] font-bold uppercase text-muted-foreground mb-3">Due Date</h4>
              <div className="flex items-center gap-2 p-2 rounded-md border bg-background text-sm">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <input 
                  type="date" 
                  defaultValue={task.dueDate ? format(new Date(task.dueDate), 'yyyy-MM-dd') : ''}
                  onChange={(e) => onUpdate({ dueDate: e.target.value })}
                  className="bg-transparent border-none outline-none w-full"
                />
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-bold uppercase text-muted-foreground mb-3">Status</h4>
              <Select 
                defaultValue={task.status} 
                onValueChange={(val) => onUpdate({ status: val })}
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todo">To Do</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="review">Review</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <h4 className="text-[10px] font-bold uppercase text-muted-foreground mb-3">Priority</h4>
              <Select 
                defaultValue={task.priority} 
                onValueChange={(val) => onUpdate({ priority: val })}
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="pt-4 border-t">
              <Button variant="outline" className="w-full justify-start gap-2 text-xs h-8">
                <Paperclip className="w-3 h-3" /> Attach File
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
