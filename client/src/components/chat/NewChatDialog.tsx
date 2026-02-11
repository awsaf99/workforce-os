import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Plus, Search, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useChatUsers } from "@/hooks/use-chat-users";
import { cn } from "@/lib/utils";

interface NewChatDialogProps {
  onStartChat: (userIds: string[], name?: string) => void;
  currentUser: any;
}

export function NewChatDialog({ onStartChat, currentUser }: NewChatDialogProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [isGroup, setIsGroup] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [groupName, setGroupName] = useState("");
  const { users, isLoading } = useChatUsers();

  const filteredUsers = users?.filter((user) => {
    if (user._id === currentUser.id) return false;
    
    const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
    return fullName.includes(search.toLowerCase()) || 
           user.username.toLowerCase().includes(search.toLowerCase());
  });

  const handleSelect = (userId: string) => {
    if (isGroup) {
      setSelectedUsers(prev => 
        prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
      );
    } else {
      onStartChat([userId]);
      setOpen(false);
    }
  };

  const handleCreateGroup = () => {
    if (selectedUsers.length > 0) {
      onStartChat(selectedUsers, groupName || "New Group");
      setOpen(false);
      setSelectedUsers([]);
      setGroupName("");
      setIsGroup(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="icon" variant="ghost" className="hover:bg-slate-100 rounded-xl transition-all">
          <Plus className="w-5 h-5 text-slate-600" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] !bg-white !border-slate-200 !text-slate-900 rounded-3xl shadow-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between pr-6">
            <DialogTitle className="text-xl font-bold text-slate-900">{ isGroup ? "Create Group" : "New Message"}</DialogTitle>
            <Button 
              variant="link" 
              className="text-primary p-0 h-auto font-bold text-xs uppercase tracking-wider" 
              onClick={() => { setIsGroup(!isGroup); setSelectedUsers([]); }}
            >
              {isGroup ? "Direct Message" : "Group Chat"}
            </Button>
          </div>
        </DialogHeader>
        <div className="space-y-4">
          {isGroup && (
            <div className="space-y-3">
               <Input 
                placeholder="Group Name (Optional)" 
                className="bg-slate-50 border-slate-200 rounded-xl focus:border-primary/50 shadow-sm"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
              />
              <div className="flex flex-wrap gap-2 min-h-[40px] p-2 rounded-xl bg-slate-50 border border-dashed border-slate-200">
                {selectedUsers.length === 0 && <span className="text-xs text-slate-400 p-1">No users selected</span>}
                {selectedUsers.map(id => {
                  const user = users?.find(u => u._id === id);
                  return (
                    <div key={id} className="bg-primary/10 text-primary text-[10px] px-2 py-1 rounded-full border border-primary/30 flex items-center gap-1 font-bold">
                      {user?.firstName}
                      <button onClick={() => handleSelect(id)} className="hover:text-slate-900">×</button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="relative group">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search people..." 
              className="pl-10 bg-slate-50 border-slate-200 rounded-xl focus:border-primary/50 shadow-sm" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <ScrollArea className="h-[300px] pr-4">
            {isLoading ? (
              <div className="text-center text-slate-400 py-8 italic text-sm">Searching directory...</div>
            ) : filteredUsers?.length === 0 ? (
              <div className="text-center text-slate-400 py-8 italic text-sm">No users found</div>
            ) : (
              <div className="space-y-1">
                {filteredUsers?.map((user) => (
                  <button
                    key={user._id}
                    onClick={() => handleSelect(user._id)}
                    className={cn(
                      "w-full flex items-center gap-4 p-3 rounded-2xl transition-all duration-300 relative group",
                      selectedUsers.includes(user._id) 
                        ? "bg-primary/10 border-primary/20 shadow-md border" 
                        : "hover:bg-slate-50 border border-transparent"
                    )}
                  >
                    <Avatar className="w-10 h-10 border-2 border-slate-100 shadow-sm">
                      <AvatarImage src={user.avatar} />
                      <AvatarFallback className="bg-slate-900 text-white text-xs font-bold">{user.firstName[0]}{user.lastName[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 overflow-hidden">
                      <p className="font-bold text-slate-900 group-hover:text-primary transition-colors truncate">{user.firstName} {user.lastName}</p>
                      <p className="text-xs text-slate-500 truncate italic">{user.designation}</p>
                    </div>
                    {isGroup && (
                       <div className={cn(
                         "w-5 h-5 rounded-full border-2 transition-all flex items-center justify-center",
                         selectedUsers.includes(user._id) ? "bg-primary border-primary" : "border-slate-300"
                       )}>
                         {selectedUsers.includes(user._id) && <Plus className="w-3 h-3 text-white rotate-45" />}
                       </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </ScrollArea>
          
          {isGroup && (
            <Button 
              className="w-full h-12 rounded-2xl shadow-lg shadow-primary/20" 
              disabled={selectedUsers.length === 0}
              onClick={handleCreateGroup}
            >
              Create Group Chat
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
