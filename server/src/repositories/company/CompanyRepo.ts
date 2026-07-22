// src/repositories/company/CompanyRepo.ts
import { BaseRepo } from "../../repositories/BaseRepo";
import Company from "../../db/models/Company";

export class CompanyRepo extends BaseRepo<Company> {
  constructor() {
    super(Company);
  }
}