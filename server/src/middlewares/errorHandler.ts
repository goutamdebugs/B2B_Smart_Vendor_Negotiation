import { Request, Response, NextFunction } from "express";
import { UserFriendlyException } from "../dtos/common/UserFriendlyException";
import { ResponseDto } from "../dtos/common/ResponseDto";
import { BaseError as SequelizeBaseError } from "sequelize";

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let statusCode = 500;
  let message = "Internal Server Error";
  let errors: any = null;

  // 1. Handle Custom UserFriendlyException
  if (err instanceof UserFriendlyException) {
    statusCode = err.statusCode;
    message = err.message;
  } 
  // 2. Handle Sequelize Database Errors
  else if (err instanceof SequelizeBaseError) {
    statusCode = 400;
    message = "Database Error";
    errors = err.message;
  } 
  // 3. Handle JSON Web Token Errors
  else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid Token";
  } 
  else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token Expired";
  } 
  // 4. Handle standard errors with custom status codes if attached
  else if (err.statusCode || err.status) {
    statusCode = err.statusCode || err.status;
    message = err.message;
  } 
  // 5. Fallback for unhandled errors
  else {
    message = err.message || message;
  }

  // Log error for debugging purposes (consider using Winston/Morgan in production)
  console.error(`[Error] ${req.method} ${req.url}:`, err);

  // Return formatted response using your ResponseDto pattern
  const response = ResponseDto.GetError(message, statusCode);
  return res.status(statusCode).json(response);
};