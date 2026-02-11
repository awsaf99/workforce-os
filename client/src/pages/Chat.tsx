import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { io, Socket } from "socket.io-client";
import { useAuth } from "@/hooks/use-auth";
import { api, buildUrl } from "@shared/routes";
import { ChatSidebar } from "@/components/chat/ChatSidebar";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { Layout } from "@/components/Layout";
import { useToast } from "@/hooks/use-toast";

import { apiRequest } from "@/lib/queryClient";

export default function Chat() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  
  // Connect to Socket.io
  useEffect(() => {
    if (!user) return;

    const newSocket = io(import.meta.env.VITE_API_URL || "http://localhost:5000", {
      withCredentials: true,
    });

    newSocket.on("connect", () => {
      console.log("Connected to socket server");
    });

    newSocket.on("receive_message", (message) => {
      queryClient.setQueryData(
        [api.chat.getMessages.path.replace(":conversationId", message.conversationId)],
        (old: any[]) => [...(old || []), message]
      );
      
      // Update conversation list last message
      queryClient.invalidateQueries({ queryKey: [api.chat.getConversations.path] });
    });

    newSocket.on("user_typing", (data) => {
      if (data.conversationId === activeConversationId && data.userId !== user.id) {
        setTypingUsers((prev) => [...new Set([...prev, data.username])]);
      }
    });

    newSocket.on("user_stop_typing", (data) => {
      if (data.conversationId === activeConversationId) {
        setTypingUsers((prev) => prev.filter((u) => u !== data.username));
      }
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [user, queryClient, activeConversationId]);

  // Join conversation room when active conversation changes
  useEffect(() => {
    if (socket && activeConversationId) {
      socket.emit("join_conversation", activeConversationId);
      
      return () => {
        socket.emit("leave_conversation", activeConversationId);
        setTypingUsers([]);
      };
    }
  }, [socket, activeConversationId]);

  // Fetch Conversations
  const { data: conversations = [] } = useQuery({
    queryKey: [api.chat.getConversations.path],
    queryFn: async () => {
      const res = await apiRequest("GET", api.chat.getConversations.path);
      return res.json();
    },
    enabled: !!user,
  });

  // Fetch Messages
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: [api.chat.getMessages.path.replace(":conversationId", activeConversationId || "")],
    queryFn: async () => {
      if (!activeConversationId) return [];
      const url = buildUrl(api.chat.getMessages.path, { conversationId: activeConversationId });
      const res = await apiRequest("GET", url);
      return res.json();
    },
    enabled: !!activeConversationId,
  });

  // Send Message Mutation
  const sendMessageMutation = useMutation({
    mutationFn: async ({ content, attachments }: { content: string, attachments: File[] }) => {
      if (!socket || !activeConversationId) return;

      const attachmentData = [];
      
      // Upload files first
      for (const file of attachments) {
        const formData = new FormData();
        formData.append("file", file);
        
        const res = await fetch(api.chat.upload.path, {
          method: "POST",
          body: formData,
          credentials: "include",
        });
        
        if (!res.ok) throw new Error("Failed to upload file");
        const data = await res.json();
        attachmentData.push(data);
      }

      socket.emit("send_message", {
        conversationId: activeConversationId,
        content,
        attachments: attachmentData
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    }
  });

  const handleSendMessage = (content: string, attachments: File[]) => {
    sendMessageMutation.mutate({ content, attachments });
  };

  const handleTyping = () => {
    if (socket && activeConversationId) {
      socket.emit("typing", { conversationId: activeConversationId });
    }
  };

  const handleStopTyping = () => {
    if (socket && activeConversationId) {
      socket.emit("stop_typing", { conversationId: activeConversationId });
    }
  };

  // Create Conversation Mutation
  const createConversationMutation = useMutation({
    mutationFn: async ({ participantIds, name, type }: { participantIds: string[], name?: string, type?: string }) => {
      const res = await apiRequest("POST", api.chat.createConversation.path, {
        participantIds,
        name,
        type: type || (participantIds.length > 1 ? "group" : "direct")
      });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.chat.getConversations.path] });
      setActiveConversationId(data._id);
      // Join the new room immediately
      if (socket) {
        socket.emit("join_conversation", data._id);
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start conversation",
        variant: "destructive",
      });
    }
  });

  const handleNewChat = (userIds: string[], name?: string) => {
    createConversationMutation.mutate({ 
      participantIds: userIds, 
      name,
      type: userIds.length > 1 ? "group" : "direct" 
    });
  };

  const activeConversation = conversations.find((c: any) => c._id === activeConversationId);

  return (
    <Layout>
      <div className="flex h-[calc(100vh-140px)] bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-2xl shadow-slate-200/30 transition-all hover:shadow-slate-200/40">
        <ChatSidebar 
          conversations={conversations} 
          activeConversationId={activeConversationId}
          onSelectConversation={setActiveConversationId}
          onNewChat={handleNewChat}
          currentUser={user}
        />
        <ChatWindow 
          conversation={activeConversation}
          messages={messages}
          currentUser={user}
          isLoading={messagesLoading}
          onSendMessage={handleSendMessage}
          onTyping={handleTyping}
          onStopTyping={handleStopTyping}
          typingUsers={typingUsers}
        />
      </div>
    </Layout>
  );
}
