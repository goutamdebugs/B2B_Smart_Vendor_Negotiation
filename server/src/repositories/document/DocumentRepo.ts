// // src/repositories/document/DocumentRepo.ts
// import { BaseRepo } from "../../repositories/BaseRepo";
// import Document from "../../db/models/Document";

// export class DocumentRepo extends BaseRepo<Document> {
//   constructor() {
//     super(Document);
//   }

//   async findByQuoteId(quoteId: number): Promise<Document[]> {
//     return this.model.findAll({ where: { quoteId } });
//   }
// }