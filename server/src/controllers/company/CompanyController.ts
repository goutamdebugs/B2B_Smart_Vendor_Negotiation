// import { Controller, Get, Route, Tags, Security, Path } from "tsoa";
// import { CompanyService } from "../../services/company/CompanyService";
// import { CompanyResponseDto } from "../../dtos/company/CompanyResponseDto";
// import { ResponseDto } from "../../dtos/common/ResponseDto";

// @Route("companies")
// @Tags("Company")
// @Security("jwt")
// export class CompanyController extends Controller {
//   constructor(private companyService: CompanyService = new CompanyService()) {
//     super();
//   }

//   @Get()
//   public async getAll(): Promise<ResponseDto<CompanyResponseDto[] | null>> {
//     return ResponseDto.ReturnResult(() => this.companyService.getAll());
//   }

//   @Get("{id}")
//   public async getById(@Path() id: number): Promise<ResponseDto<CompanyResponseDto | null>> {
//     return ResponseDto.ReturnResult(() => this.companyService.getById(id));
//   }
// }