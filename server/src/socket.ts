import { Server, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import jwt from "jsonwebtoken";
import cookie from "cookie";
import { MessageModel } from "./models/message.model";
import { ConversationModel } from "./models/conversation.model";

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || "access_secret";

interface AuthSocket extends Socket {
  user?: any;
}

export const initializeSocket = (httpServer: HttpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true,
    },
  });

  io.use((socket: AuthSocket, next) => {
    const cookies = cookie.parse(socket.handshake.headers.cookie || "");
    const token = cookies.accessToken;

    if (!token) {
      return next(new Error("Authentication error"));
    }

    try {
      const decoded = jwt.verify(token, ACCESS_TOKEN_SECRET);
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error("Authentication error"));
    }
  });

  io.on("connection", (socket: AuthSocket) => {
    console.log(`User connected: ${socket.user.id}`);

    // Join user to their own room for direct notifications
    socket.join(socket.user.id);

    // Join conversation room
    socket.on("join_conversation", (conversationId) => {
      socket.join(conversationId);
      console.log(`User ${socket.user.id} joined conversation ${conversationId}`);
    });

    // Leave conversation room
    socket.on("leave_conversation", (conversationId) => {
      socket.leave(conversationId);
      console.log(`User ${socket.user.id} left conversation ${conversationId}`);
    });

    // Handle sending messages
    socket.on("send_message", async (data) => {
      try {
        const { conversationId, content, attachments } = data;
        
        const newMessage = await MessageModel.create({
          conversationId,
          sender: socket.user.id,
          content,
          attachments,
          readBy: [socket.user.id]
        });

        // Update conversation last message
        await ConversationModel.findByIdAndUpdate(conversationId, {
          lastMessage: newMessage._id,
          lastMessageAt: new Date()
        });

        // Populate sender details before emitting
        await newMessage.populate("sender", "username role");

        // Emit to room
        io.to(conversationId).emit("receive_message", newMessage);

        // Notify participants (e.g. for unread counts) - optional optimization
        // const conversation = await ConversationModel.findById(conversationId);
        // conversation?.participants.forEach(p => {
        //   if (p.toString() !== socket.user.id) {
        //     io.to(p.toString()).emit("new_message_notification", newMessage);
        //   }
        // });

      } catch (error) {
        console.error("Error sending message:", error);
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    // Typing indicators
    socket.on("typing", (data) => {
      socket.to(data.conversationId).emit("user_typing", {
        conversationId: data.conversationId,
        userId: socket.user.id,
        username: socket.user.username
      });
    });

    socket.on("stop_typing", (data) => {
      socket.to(data.conversationId).emit("user_stop_typing", {
        conversationId: data.conversationId,
        userId: socket.user.id
      });
    });

    // Read receipts
    socket.on("mark_read", async (data) => {
      try {
        const { conversationId, messageIds } = data;
        // Update messages
        await MessageModel.updateMany(
          { _id: { $in: messageIds }, readBy: { $ne: socket.user.id } },
          { $addToSet: { readBy: socket.user.id } }
        );
        
        // Notify others in the room
        socket.to(conversationId).emit("messages_read", {
          conversationId,
          userId: socket.user.id,
          messageIds
        });
      } catch (error) {
        console.error("Error marking read:", error);
      }
    });

    socket.on("disconnect", () => {
      console.log("User disconnected");
    });
  });

  return io;
};
