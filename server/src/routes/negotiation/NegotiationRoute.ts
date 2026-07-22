import express from "express";
import { NegotiationController } from "../../controllers/negotiation/NegotiationController";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../middlewares/asyncHandler";

export class NegotiationRoute {
  public router: express.Router;

  constructor(private controller: NegotiationController = new NegotiationController()) {
    this.router = express.Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.setupGetRoomByQuoteRoute();
    this.setupSendMessageRoute();
    this.setupGetMessagesRoute();
    this.setupCloseRoomRoute();
  }

  private setupGetRoomByQuoteRoute(): void {
    // getRoomByQuote expects the quoteId from URL
    this.router.get(
      "/room/quote/:quoteId",
      authenticate,
      asyncHandler(async (req, res, next) =>
        this.controller.getRoomByQuote(Number(req.params.quoteId))
      )
    );
  }

  private setupSendMessageRoute(): void {
    // sendMessage expects the Express request (for user info) and the body
    this.router.post(
      "/messages",
      authenticate,
      asyncHandler(async (req, res, next) =>
        this.controller.sendMessage(req, req.body)
      )
    );
  }

  private setupGetMessagesRoute(): void {
    // getMessages expects the roomId from URL
    this.router.get(
      "/rooms/:roomId/messages",
      authenticate,
      asyncHandler(async (req, res, next) =>
        this.controller.getMessages(Number(req.params.roomId))
      )
    );
  }

  private setupCloseRoomRoute(): void {
    // closeRoom expects the roomId from URL
    this.router.post(
      "/rooms/:roomId/close",
      authenticate,
      asyncHandler(async (req, res, next) =>
        this.controller.closeRoom(Number(req.params.roomId))
      )
    );
  }
}