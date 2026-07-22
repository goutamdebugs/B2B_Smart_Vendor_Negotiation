import express from "express";
import { NotificationController } from "../../controllers/notification/NotificationController";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../middlewares/asyncHandler";

export class NotificationRoute {
  public router: express.Router;

  constructor(private controller: NotificationController = new NotificationController()) {
    this.router = express.Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.setupGetUnreadRoute();
    this.setupGetAllRoute();
    this.setupMarkAsReadRoute();
  }

  private setupGetUnreadRoute(): void {
    // getUnread expects the Express request (to get authenticated user info)
    this.router.get(
      "/unread",
      authenticate,
      asyncHandler(async (req, res, next) => this.controller.getUnread(req))
    );
  }

  private setupGetAllRoute(): void {
    // getAll expects the Express request
    this.router.get(
      "/",
      authenticate,
      asyncHandler(async (req, res, next) => this.controller.getAll(req))
    );
  }

  private setupMarkAsReadRoute(): void {
    // markAsRead expects the request body: { ids: number[] }
    this.router.post(
      "/mark-read",
      authenticate,
      asyncHandler(async (req, res, next) => this.controller.markAsRead(req.body))
    );
  }
}