import { Request } from "express";
// try global 
//use for merge conflict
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