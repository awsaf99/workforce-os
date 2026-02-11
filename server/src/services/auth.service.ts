import jwt from "jsonwebtoken";
import { UserModel, IUserModel } from "../models/user.model";
import { AppError } from "../middleware/error.middleware";

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || "access_secret";
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || "refresh_secret";
const ACCESS_TOKEN_EXPIRY = "15m";
const REFRESH_TOKEN_EXPIRY = "7d";

export class AuthService {
  static generateAccessToken(user: IUserModel) {
    return jwt.sign(
      { 
        id: user._id, 
        username: user.username, 
        role: user.role,
        roleId: user.roleId,
        companyId: user.companyId
      },
      ACCESS_TOKEN_SECRET,
      { expiresIn: ACCESS_TOKEN_EXPIRY }
    );
  }

  static generateRefreshToken(user: IUserModel) {
    return jwt.sign(
      { id: user._id },
      REFRESH_TOKEN_SECRET,
      { expiresIn: REFRESH_TOKEN_EXPIRY }
    );
  }

  static async verifyRefreshToken(token: string) {
    try {
      const decoded = jwt.verify(token, REFRESH_TOKEN_SECRET) as { id: string };
      const user = await UserModel.findById(decoded.id);
      if (!user) throw new AppError("User not found", 401);
      return user;
    } catch (err) {
      throw new AppError("Invalid refresh token", 401);
    }
  }
}
