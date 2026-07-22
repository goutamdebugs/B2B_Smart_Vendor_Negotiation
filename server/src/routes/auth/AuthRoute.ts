import express from "express";
import { AuthController } from "../../controllers/auth/AuthController";
import { asyncHandler } from "../../middlewares/asyncHandler";

export class AuthRoute {
  public router: express.Router;

  constructor(private controller: AuthController = new AuthController()) {
    this.router = express.Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // Buyer Registration
    this.router.post(
      "/buyer/register",
      asyncHandler(async (req) => this.controller.buyerRegister(req.body))
    );

    // Vendor Registration
    this.router.post(
      "/vendor/register",
      asyncHandler(async (req) => this.controller.vendorRegister(req.body))
    );

    // Buyer Login
    this.router.post(
      "/buyer/login",
      asyncHandler(async (req) => this.controller.buyerLogin(req.body))
    );

    // Vendor Login
    this.router.post(
      "/vendor/login",
      asyncHandler(async (req) => this.controller.vendorLogin(req.body))
    );

    // Refresh Token
    this.router.post(
      "/refresh",
      asyncHandler(async (req) => this.controller.refreshToken(req.body))
    );

    // Logout
    this.router.post(
      "/logout",
      asyncHandler(async (req) => this.controller.logout(req.body))
    );
  }
}