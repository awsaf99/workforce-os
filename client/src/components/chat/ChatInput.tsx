import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Paperclip, Send, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ChatInputProps {
  onSendMessage: (content: string, attachments: File[]) => void;
  onTyping: () => void;
  onStopTyping: () => void;
}

export function ChatInput({ onSendMessage, onTyping, onStopTyping }: ChatInputProps) {
  const [message, setMessage] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    
    onTyping();
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    typingTimeoutRef.current = setTimeout(() => {
      onStopTyping();
    }, 1000);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      if (files.length + attachments.length > 5) {
        toast({
          title: "Too many files",
          description: "You can only upload up to 5 files at a time.",
          variant: "destructive",
        });
        return;
      }
      setAttachments([...attachments, ...files]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index));
  };

  const handleSend = () => {
    if (!message.trim() && attachments.length === 0) return;
    
    onSendMessage(message, attachments);
    setMessage("");
    setAttachments([]);
    onStopTyping();
  };

  return (
    <div className="p-6 border-t border-slate-100 bg-white/80 backdrop-blur-sm shadow-lg">
      {attachments.length > 0 && (
        <div className="flex gap-2 mb-2 overflow-x-auto pb-2">
          {attachments.map((file, i) => (
            <div key={i} className="relative bg-slate-100 p-2 rounded-lg flex items-center gap-2 min-w-[150px] border border-slate-200">
              <span className="text-xs truncate max-w-[120px] text-slate-700 font-medium">{file.name}</span>
              <button 
                onClick={() => removeAttachment(i)}
                className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-0.5 shadow-sm"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
      
      <div className="flex gap-2 items-end">
        <input 
          type="file" 
          multiple 
          className="hidden" 
          ref={fileInputRef}
          onChange={handleFileSelect}
        />
        <Button 
          variant="outline" 
          size="icon" 
          className="shrink-0 h-12 w-12 rounded-2xl bg-slate-50 border-slate-200 hover:bg-slate-100 transition-all shadow-sm"
          onClick={() => fileInputRef.current?.click()}
        >
          <Paperclip className="w-5 h-5 text-slate-600" />
        </Button>
        
        <Textarea
          value={message}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Write your message..."
          className="min-h-[50px] max-h-[150px] resize-none bg-white border-slate-200 focus:border-primary/50 rounded-2xl p-3 scrollbar-hide text-slate-900 placeholder:text-slate-400 shadow-sm"
          rows={1}
        />
        
        <Button 
          onClick={handleSend} 
          size="icon" 
          className="shrink-0 h-12 w-12 rounded-2xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all"
        >
          <Send className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}
