
import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt";
import { UserFriendlyException } from "../dtos/common/UserFriendlyException";


export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new UserFriendlyException("No token provided", 401);
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyAccessToken(token as string);

    // Attach user info to request. Expected shape: { id, email, userType: "buyer" | "vendor" }
    req.user = {
      id: decoded.id,
      email: decoded.email,
      userType: decoded.userType
    };
    // console.log(decoded)

    next();
  } catch (error: any) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return next(new UserFriendlyException("Invalid or expired token", 401));
    }
    next(error);
  }
};

console.log(authenticate)