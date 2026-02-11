import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from "date-fns";
import { FileIcon } from "lucide-react";

interface MessageBubbleProps {
  message: any;
  isCurrentUser: boolean;
}

export function MessageBubble({ message, isCurrentUser }: MessageBubbleProps) {
  return (
    <div className={cn("flex gap-3 mb-4", isCurrentUser ? "flex-row-reverse" : "flex-row")}>
      <Avatar className="w-8 h-8 border-2 border-slate-100 shadow-sm">
        <AvatarImage src={message.sender.avatar} />
        <AvatarFallback className="bg-slate-900 text-white text-xs font-bold">{message.sender.username[0].toUpperCase()}</AvatarFallback>
      </Avatar>
      
      <div className={cn("flex flex-col max-w-[70%]", isCurrentUser ? "items-end" : "items-start")}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-bold text-slate-600">{message.sender.username}</span>
          <span className="text-[10px] text-slate-400 font-medium">{format(new Date(message.createdAt), "h:mm a")}</span>
        </div>
        
        <div className={cn(
          "p-4 rounded-[1.5rem] text-sm leading-relaxed shadow-md relative group transition-all duration-300",
          isCurrentUser 
            ? "bg-gradient-to-br from-primary to-indigo-600 text-white rounded-tr-none shadow-primary/20 hover:shadow-lg hover:shadow-primary/30" 
            : "bg-white text-slate-900 border border-slate-200 rounded-tl-none hover:shadow-lg"
        )}>
          {!isCurrentUser && (
             <div className="absolute -left-1 top-0 w-2 h-2 bg-white border-l border-t border-slate-200 [clip-path:polygon(100%_0,0_0,100%_100%)]" />
          )}
          {isCurrentUser && (
             <div className="absolute -right-1 top-0 w-2 h-2 bg-primary [clip-path:polygon(100%_0,0_0,0_100%)]" />
          )}
          {message.content && <p className="whitespace-pre-wrap">{message.content}</p>}
          
          {message.attachments && message.attachments.length > 0 && (
            <div className="mt-4 space-y-3">
              {message.attachments.map((att: any, i: number) => (
                <div key={i} className="group/att relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 transition-all hover:bg-slate-100">
                  {att.type.startsWith("image/") ? (
                    <div className="relative aspect-auto max-w-[300px]">
                       <img src={att.url} alt={att.name} className="w-full h-full object-cover rounded-xl" />
                    </div>
                  ) : (
                    <a href={att.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 text-slate-700 hover:text-slate-900 transition-colors">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover/att:bg-primary group-hover/att:text-white transition-all">
                        <FileIcon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-medium truncate">{att.name}</p>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">{(att.size / 1024).toFixed(1)} KB</p>
                      </div>
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
