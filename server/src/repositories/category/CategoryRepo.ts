// src/repositories/category/CategoryRepo.ts
import { BaseRepo } from "../../repositories/BaseRepo";
import Category from "../../db/models/Category";

export class CategoryRepo extends BaseRepo<Category> {
  constructor() {
    super(Category);
  }

  async findByIds(ids: number[]): Promise<Category[]> {
    return this.model.findAll({ where: { id: ids } });
  }
}