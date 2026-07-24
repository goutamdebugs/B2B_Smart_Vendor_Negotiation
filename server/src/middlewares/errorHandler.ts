import { Request, Response, NextFunction } from "express";
import { UserFriendlyException } from "../dtos/common/UserFriendlyException";
import { ResponseDto } from "../dtos/common/ResponseDto";
import { BaseError as SequelizeBaseError } from "sequelize";
import logger from "../utils/logger";

export const errorHandler = (
  err: any,
  req: any, 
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
  else if (err instanceof SequelizeBaseError) {
    statusCode = 400;
    message = "Database Error";
    errors = err.message;
  } 
  
  else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid Token";
  } 
  else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token Expired";
  } 

  else if (err.statusCode || err.status) {
    statusCode = err.statusCode || err.status;
    message = err.message;
  } 
  
  else {
    message = err.message || message;
  }

  
  const userId = req.user?.id || req.user?.vendorId || null; 
  const userType = req.user?.userType || "unknown";
  
  
  const duration = req.startTime ? Date.now() - req.startTime : 0;

  const logContext = {
    traceId: req.traceId || "N/A",
    spanId: req.headers['x-b3-spanid'] || "span-" + Math.floor(Math.random() * 1000), 
    method: req.route?.stack[0]?.name || "anonymous", 
    vendorId: userId,
    userId: userId,
    userType: userType,
    request: {
      url: req.originalUrl,
      method: req.method,
      ip: req.ip || req.headers['x-forwarded-for'],
      userAgent: req.headers['user-agent']
    },
    error: {
      name: err.name || "Error",
      message: err.message,
      stack: statusCode >= 500 ? err.stack : undefined, 
      code: err.code || err.parent?.code || "N/A", 
      details: errors 
    },
    duration: duration
  };

  
  if (statusCode >= 500) {
    logger.error(message, logContext);
  } else {
    logger.warn(message, logContext);
  }

  const response = ResponseDto.GetError(message, statusCode);
  return res.status(statusCode).json(response);
};