import express from "express";
import { BuyerController } from "../../controllers/buyer/BuyerController";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../middlewares/asyncHandler";

export class BuyerRoute {
  public router: express.Router;

  constructor(private controller: BuyerController = new BuyerController()) {
    this.router = express.Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.setupProfileRoute();
  }

  private setupProfileRoute(): void {
    // Wrapping in arrow function preserves 'this' and passes the Express request
    this.router.get(
      "/profile",
      authenticate,
      asyncHandler(async (req, res, next) => this.controller.getProfile(req))
    );
  }
}