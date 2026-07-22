// // src/services/document/DocumentService.ts
// import { DocumentRepo } from "../../repositories/document/DocumentRepo";
// import { QuoteRepo } from "../../repositories/quote/QuoteRepo";
// import { mapper } from "../../mapper";
// import { DocumentResponseDto } from "../../dtos/document/DocumentResponseDto";
// import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";

// export class DocumentService {
//   constructor(
//     private documentRepo: DocumentRepo = new DocumentRepo(),
//     private quoteRepo: QuoteRepo = new QuoteRepo()
//   ) {}

//   async uploadDocument(params: {
//     quoteId: number;
//     fileName: string;
//     filePath: string;
//     uploadedByType: "buyer" | "vendor";
//     uploadedById: number;
//   }): Promise<DocumentResponseDto> {
//     const quote = await this.quoteRepo.findById(params.quoteId);
//     if (!quote) throw new UserFriendlyException("Quote not found", 404);

//     const doc = await this.documentRepo.create(params);
//     return mapper.map(doc, Document, DocumentResponseDto);
//   }

//   async getDocumentsByQuote(quoteId: number): Promise<DocumentResponseDto[]> {
//     const docs = await this.documentRepo.findByQuoteId(quoteId);
//     return mapper.mapArray(docs, Document, DocumentResponseDto);
//   }
// }