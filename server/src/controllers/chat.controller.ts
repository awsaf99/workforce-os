import { Request, Response, NextFunction } from "express";
import { ConversationModel } from "../models/conversation.model";
import { MessageModel } from "../models/message.model";
import { UserModel } from "../models/user.model";
import { UploadService } from "../services/upload.service";
import { AppError } from "../middleware/error.middleware";
import { EmployeeModel } from "../models/employee.model";

export class ChatController {
  static async getConversations(req: any, res: Response, next: NextFunction) {
    try {
      const userId = req.user.id;
      const conversations = await ConversationModel.find({
        participants: userId
      })
      .populate("participants", "username role")
      .populate("lastMessage")
      .sort({ lastMessageAt: -1 });

      res.status(200).json(conversations);
    } catch (error) {
      next(error);
    }
  }

  static async getMessages(req: any, res: Response, next: NextFunction) {
    try {
      const { conversationId } = req.params;
      const messages = await MessageModel.find({ conversationId })
        .populate("sender", "username role")
        .sort({ createdAt: 1 });

      res.status(200).json(messages);
    } catch (error) {
      next(error);
    }
  }

  static async createConversation(req: any, res: Response, next: NextFunction) {
    try {
      const { participantIds, type, name, departmentId } = req.body;
      const userId = req.user.id;

      const participants = [...new Set([...participantIds, userId])];

      // Check if direct conversation already exists
      if (type === "direct" && participants.length === 2) {
        const existing = await ConversationModel.findOne({
          type: "direct",
          participants: { $all: participants, $size: 2 }
        });
        if (existing) {
          return res.status(200).json(existing);
        }
      }

      const conversation = await ConversationModel.create({
        participants,
        type,
        name,
        departmentId,
        createdBy: userId,
        admins: [userId]
      });

      await conversation.populate("participants", "username role");

      res.status(201).json(conversation);
    } catch (error) {
      next(error);
    }
  }

  static async uploadFile(req: any, res: Response, next: NextFunction) {
    try {
      console.log("ChatController.uploadFile called");
      if (!req.file) {
        console.log("No file in request");
        throw new AppError("No file uploaded", 400);
      }

      console.log(`Uploading file: ${req.file.originalname}, size: ${req.file.size}`);
      const url = await UploadService.uploadFile(req.file.buffer, "workforce-pro/chat");
      
      console.log(`File uploaded successfully: ${url}`);
      res.status(200).json({
        name: req.file.originalname,
        url,
        type: req.file.mimetype,
        size: req.file.size
      });
    } catch (error) {
      console.error("ChatController.uploadFile error:", error);
      next(error);
    }
  }

  static async getUsers(req: any, res: Response, next: NextFunction) {
    try {
      const users = await UserModel.find({ companyId: req.user.companyId })
        .select("username role _id")
        .lean();
      
      // Fetch employee details to get names
      const employees = await EmployeeModel.find({ companyId: req.user.companyId })
        .select("userId firstName lastName designation profilePicture")
        .lean();

      const userMap = new Map(employees.map(emp => [emp.userId.toString(), emp]));

      const chatUsers = users.map(user => {
        const emp = userMap.get(user._id.toString());
        return {
          _id: user._id,
          username: user.username,
          role: user.role,
          firstName: emp?.firstName || user.username,
          lastName: emp?.lastName || "",
          designation: emp?.designation || user.role,
          avatar: emp?.profilePicture
        };
      });

      res.json({ status: "success", data: { users: chatUsers } });
    } catch (err) {
      next(err);
    }
  }
}
