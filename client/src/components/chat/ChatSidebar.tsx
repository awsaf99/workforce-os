import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { NewChatDialog } from "./NewChatDialog";

interface ChatSidebarProps {
  conversations: any[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: (userId: string) => void;
  currentUser: any;
}

export function ChatSidebar({ 
  conversations, 
  activeConversationId, 
  onSelectConversation, 
  onNewChat,
  currentUser
}: ChatSidebarProps) {
  
  const getConversationName = (conv: any) => {
    if (conv.type === "direct") {
      const otherUser = conv.participants.find((p: any) => p._id !== currentUser.id);
      return otherUser?.username || "Unknown User";
    }
    return conv.name || "Group Chat";
  };

  const getConversationAvatar = (conv: any) => {
    if (conv.type === "direct") {
      const otherUser = conv.participants.find((p: any) => p._id !== currentUser.id);
      return otherUser?.username[0].toUpperCase() || "?";
    }
    return conv.name?.[0].toUpperCase() || "G";
  };

  return (
    <div className="w-80 border-r border-slate-100 flex flex-col h-full bg-slate-50/30">
      <div className="p-6 border-b border-slate-100 space-y-4 bg-white/80 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-2xl text-slate-900">Messages</h2>
          <NewChatDialog onStartChat={onNewChat} currentUser={currentUser} />
        </div>
        <div className="relative group">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Search conversations..." 
            className="pl-10 bg-white border-slate-200/60 focus:border-primary/50 rounded-xl h-11 transition-all shadow-sm" 
          />
        </div>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="flex flex-col p-2 gap-1">
          {conversations.map((conv) => (
            <button
              key={conv._id}
              onClick={() => onSelectConversation(conv._id)}
              className={cn(
                "flex items-start gap-4 p-4 rounded-2xl text-left transition-all duration-300 relative group",
                activeConversationId === conv._id 
                  ? "bg-primary/10 shadow-md border border-primary/20" 
                  : "hover:bg-slate-50 border border-transparent"
              )}
            >
              <div className="relative">
                <Avatar className="w-12 h-12 border-2 border-slate-100 shadow-sm">
                  <AvatarImage src={conv.type === "direct" ? conv.participants.find((p: any) => p._id !== currentUser.id)?.avatar : ""} />
                  <AvatarFallback className="bg-slate-900 text-white font-bold">
                    {getConversationAvatar(conv)}
                  </AvatarFallback>
                </Avatar>
                {conv.type === "direct" && (
                   <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full shadow-sm" />
                )}
              </div>
              
              <div className="flex-1 overflow-hidden">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-900 truncate">{getConversationName(conv)}</span>
                  {conv.lastMessageAt && (
                    <span className="text-[10px] text-slate-400 font-medium">
                      {formatDistanceToNow(new Date(conv.lastMessageAt), { addSuffix: true })}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 truncate">
                  {conv.lastMessage ? (
                    <span>
                      {conv.lastMessage.sender === currentUser.id ? "You: " : ""}
                      {conv.lastMessage.content || "Sent an attachment"}
                    </span>
                  ) : (
                    "No messages yet"
                  )}
                </p>
              </div>
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
