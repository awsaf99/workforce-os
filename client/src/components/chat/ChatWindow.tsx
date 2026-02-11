import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble } from "./MessageBubble";
import { ChatInput } from "./ChatInput";
import { Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ChatWindowProps {
  conversation: any;
  messages: any[];
  currentUser: any;
  isLoading: boolean;
  onSendMessage: (content: string, attachments: File[]) => void;
  onTyping: () => void;
  onStopTyping: () => void;
  typingUsers: string[];
}

export function ChatWindow({ 
  conversation, 
  messages, 
  currentUser, 
  isLoading,
  onSendMessage,
  onTyping,
  onStopTyping,
  typingUsers
}: ChatWindowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, typingUsers]);

  if (!conversation) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        Select a conversation to start chatting
      </div>
    );
  }

  const getConversationName = () => {
    if (conversation.type === "direct") {
      const otherUser = conversation.participants.find((p: any) => p._id !== currentUser.id);
      return otherUser?.username || "Unknown User";
    }
    return conversation.name || "Group Chat";
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white relative">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white/80 backdrop-blur-sm z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <Avatar className="w-10 h-10 border-2 border-slate-100 shadow-sm">
            <AvatarFallback className="bg-slate-900 text-white uppercase font-bold">
               {getConversationName()[0]}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-bold text-lg text-slate-900">{getConversationName()}</h3>
            {typingUsers.length > 0 ? (
              <p className="text-[10px] text-primary font-bold animate-pulse flex items-center gap-1">
                <span className="w-1 h-1 bg-primary rounded-full" />
                {typingUsers.join(", ")} {typingUsers.length === 1 ? "is" : "are"} typing...
              </p>
            ) : (
              <p className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                <span className="w-1 h-1 bg-emerald-500 rounded-full" />
                Online
              </p>
            )}
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 p-6 bg-slate-50/30">
        {isLoading ? (
          <div className="flex justify-center p-4">
            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <MessageBubble 
                key={msg._id} 
                message={msg} 
                isCurrentUser={msg.sender._id === currentUser.id} 
              />
            ))}
            <div ref={scrollRef} />
          </div>
        )}
      </ScrollArea>

      <ChatInput 
        onSendMessage={onSendMessage} 
        onTyping={onTyping}
        onStopTyping={onStopTyping}
      />
    </div>
  );
}
