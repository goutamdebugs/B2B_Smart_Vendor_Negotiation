// import express from "express";
// import { CompanyController } from "../../controllers/company/CompanyController";
// import { authenticate } from "../../middlewares/authenticate";
// import { asyncHandler } from "../../middlewares/asyncHandler";

// export class CompanyRoute {
//   public router: express.Router;

//   constructor(private controller: CompanyController = new CompanyController()) {
//     this.router = express.Router();
//     this.initializeRoutes();
//   }

//   private initializeRoutes(): void {
//     this.setupGetAllRoute();
//     this.setupGetByIdRoute();
//   }

//   private setupGetAllRoute(): void {
//     // getAll needs no arguments
//     this.router.get(
//       "/",
//       asyncHandler(async (req, res, next) => this.controller.getAll())
//     );
//   }

//   private setupGetByIdRoute(): void {
//     // getById expects a numeric ID from the URL
//     this.router.get(
//       "/:id",
  
//       asyncHandler(async (req, res, next) =>
//         this.controller.getById(Number(req.params.id))
//       )
//     );
//   }
// }