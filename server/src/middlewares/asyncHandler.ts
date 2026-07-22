// src/middlewares/asyncHandler.ts
import { Request, Response, NextFunction } from "express";
import { ResponseDto } from "../dtos/common/ResponseDto";

export const asyncHandler = (fn: (...args: any[]) => Promise<any>) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await fn(req, res, next);

      if (res.headersSent) {
        return;
      }

      // যদি কন্ট্রোলার অলরেডি ResponseDto ফরম্যাটে রিটার্ন করে
      if (result instanceof ResponseDto || (result && typeof result === 'object' && 'Success' in result)) {
        const statusCode = (result as any).Success ? ((result as any).StatusCode || 200) : ((result as any).StatusCode || 500);
        return res.status(statusCode).json(result);
      }

      // সাধারণ ডাটা হলে ResponseDto দিয়ে র‍্যাপ করা
      const responseDto = await ResponseDto.ReturnResult(async () => result);
      
      let statusCode = 200;
      if (!responseDto.Success) {
        statusCode = responseDto.StatusCode || 500;
      }
      return res.status(statusCode).json(responseDto);

    } catch (error: any) {
      if (res.headersSent) {
        return next(error);
      }

      const statusCode = error.statusCode || error.status || 500;
      const message = error.message || "Internal Server Error";

      // এরর রেসপন্স হ্যান্ডেলিং
      return res.status(statusCode).json({
        Success: false,
        Message: message,
        StatusCode: statusCode,
        Result: null,
      });
    }
  };
};