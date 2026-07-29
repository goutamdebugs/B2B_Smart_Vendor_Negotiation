import { Request } from "express";
<<<<<<< HEAD
//merge conflict git checkout main
=======
// try global 
//use for merge conflict
>>>>>>> features-documents-task/dev/#119072/create_doc_after_delivery_the_order
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        name?: string;
        email: string;
        userType?: string;
      };
    }
  }
}