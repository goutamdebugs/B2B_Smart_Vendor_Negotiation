// src/utils/jwt.ts
import jwt, { SignOptions } from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET as string || "default_access_secret";
const ACCESS_EXPIRY = process.env.JWT_ACCESS_EXPIRY as string || "180m";

const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET as string || "default_refresh_secret";
const REFRESH_EXPIRY = process.env.JWT_REFRESH_EXPIRY as string || "7d";

export const signAccessToken = (payload: any): string => {
  return jwt.sign(payload, ACCESS_SECRET, { 
    expiresIn: ACCESS_EXPIRY as SignOptions["expiresIn"] 
  });
};

export const signRefreshToken = (payload: any): string => {
  return jwt.sign(payload, REFRESH_SECRET, { 
    expiresIn: REFRESH_EXPIRY as SignOptions["expiresIn"] 
  });
};

export const verifyAccessToken = (token: string): any => {
  return jwt.verify(token, ACCESS_SECRET);
};

export const verifyRefreshToken = (token: string): any => {
  return jwt.verify(token, REFRESH_SECRET);
};