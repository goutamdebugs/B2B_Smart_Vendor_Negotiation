import express from "express";
import { PurchaseRequestController } from "../../controllers/purchaseRequest/PurchaseRequestController";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../middlewares/asyncHandler";

export class PurchaseRequestRoute {
  public router: express.Router;

  constructor(private controller: PurchaseRequestController = new PurchaseRequestController()) {
    this.router = express.Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    
    this.setupGetAllOpenRequestsRoute();
    this.setupGetMyRequestsRoute();
    this.setupCreateRoute();
    this.setupGetByIdRoute();
    
  }

  private setupCreateRoute(): void {
    // create expects the Express request (for authenticated buyer) and the body
    this.router.post(
      "/",
      authenticate,
      asyncHandler(async (req, res, next) =>
        this.controller.create(req, req.body)
      )
    );
  }

  private setupGetByIdRoute(): void {
    // getById expects the numeric id from URL
    this.router.get(
      "/:id",
      authenticate,
      asyncHandler(async (req, res, next) =>
        this.controller.getById(Number(req.params.id))
      )
    );
  }

  private setupGetMyRequestsRoute(): void {
    // getMyRequests expects the Express request (to get buyerId)
    this.router.get(
      "/my",
      authenticate,
      asyncHandler(async (req, res, next) =>
        this.controller.getMyRequests(req)
      )
    );
  }

  private setupGetAllOpenRequestsRoute(): void {
   
    this.router.get(
      "/open",
      authenticate, 
      asyncHandler(async (req, res, next) =>
        this.controller.getAllOpenRequests()
      )
    );
  }
}