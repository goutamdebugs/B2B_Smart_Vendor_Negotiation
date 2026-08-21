// import { CompanyRepo } from "../../repositories/company/CompanyRepo";
// import { mapper } from "../../mapper";
// import { CompanyResponseDto } from "../../dtos/company/CompanyResponseDto";
// import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
// import Company from "../../db/models/Company";

// export class CompanyService {
//   constructor(private companyRepo: CompanyRepo = new CompanyRepo()) {}

//   async getAll(): Promise<CompanyResponseDto[]> {
//     const companies = await this.companyRepo.findAll();
//     return mapper.mapArray(companies, Company, CompanyResponseDto);
//   }

//   async getById(id: number): Promise<CompanyResponseDto> {
//     const company = await this.companyRepo.findById(id);
//     if (!company) throw new UserFriendlyException("Company not found", 404);
//     return mapper.map(company, Company, CompanyResponseDto);
//   }
// }