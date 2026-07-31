// import {
//   Controller, Post, Get, Body, Route, Tags, Security, Request, Path
// } from "tsoa";
// import { DocumentService } from "../../services/document/DocumentService";
// import { DocumentResponseDto } from "../../dtos/document/DocumentResponseDto";
// import { ResponseDto } from "../../dtos/common/ResponseDto";
// import { Request as ExpressRequest } from "express";

// @Route("documents")
// @Tags("Document")
// @Security("jwt")
// export class DocumentController extends Controller {
//   constructor(private documentService: DocumentService = new DocumentService()) {
//     super();
//   }

//   /**
//    * Upload a document reference (file upload handled via multer middleware; here we save metadata)
//    */
//   @Post()
//   public async uploadDocument(
//     @Request() req: ExpressRequest,
//     @Body() body: { quoteId: number; fileName: string; filePath: string }
//   ): Promise<ResponseDto<DocumentResponseDto | null>> {
//     const user = (req as any).user;
//     return ResponseDto.ReturnResult(() =>
//       this.documentService.uploadDocument({
//         quoteId: body.quoteId,
//         fileName: body.fileName,
//         filePath: body.filePath,
//         uploadedByType: user.userType,
//         uploadedById: user.id,
//       })
//     );
//   }

//   /**
//    * Get documents for a quote
//    */
//   @Get("quote/{quoteId}")
//   public async getByQuote(
//     @Path() quoteId: number
//   ): Promise<ResponseDto<DocumentResponseDto[] | null>> {
//     return ResponseDto.ReturnResult(() => this.documentService.getDocumentsByQuote(quoteId));
//   }
// }