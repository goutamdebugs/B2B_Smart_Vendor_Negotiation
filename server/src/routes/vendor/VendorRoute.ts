import express from "express";
import { VendorController } from "../../controllers/vendor/VendorController";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../middlewares/asyncHandler";

export class VendorRoute {
  public router: express.Router;

  constructor(private controller: VendorController = new VendorController()) {
    this.router = express.Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.setupProfileRoute();
    this.setupUpdateCategoriesRoute()
  }

  private setupProfileRoute(): void {
    // getProfile expects the Express request (to get authenticated vendor id)
    this.router.get(
      "/profile",
      authenticate,
      asyncHandler(async (req, res, next) => this.controller.getProfile(req))
    );
  }

  private setupUpdateCategoriesRoute(): void {
  this.router.put(
    "/categories",
    authenticate,
    asyncHandler(async (req, res, next) => 
      this.controller.updateCategories(req, req.body)
    )
  );
}
}