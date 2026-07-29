import { Request } from "express";
//merge conflict git checkout main
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        name?: string;
        email: string;
        userType?: string;
      };
    }
  }
}