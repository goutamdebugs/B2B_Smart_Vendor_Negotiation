import express from "express";
import { CategoryController } from "../../controllers/category/CatagoryController";
import { authenticate } from "../../middlewares/authenticate";
import { asyncHandler } from "../../middlewares/asyncHandler";

export class CategoryRoute {
  public router: express.Router;

  constructor(private controller: CategoryController = new CategoryController()) {
    this.router = express.Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.setupGetAllRoute();
    this.setupGetByIdRoute();
  }

  private setupGetAllRoute(): void {
    // getAll needs no parameters – just call it
    this.router.get(
      "/",
      authenticate,
      asyncHandler(async (req, res, next) => this.controller.getAll())
    );
  }

  private setupGetByIdRoute(): void {
    // getById expects the numeric id from the path
    this.router.get(
      "/:id",
      authenticate,
      asyncHandler(async (req, res, next) =>
        this.controller.getById(Number(req.params.id))
      )
    );
  }
}