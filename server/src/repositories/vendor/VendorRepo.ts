// src/repositories/vendor/VendorRepo.ts
import { BaseRepo } from "../../repositories/BaseRepo";
import Vendor from "../../db/models/Vendor";

export class VendorRepo extends BaseRepo<Vendor> {
  constructor() {
    super(Vendor);
  }

  async findByEmail(email: string): Promise<Vendor | null> {
    return this.model.findOne({ where: { email } });
  }

  async findByIdWithCategories(id: number): Promise<Vendor | null> {
    return this.model.findByPk(id, {
      include: ['categories']
    });
  }

  async findVendorsByCategoryIds(categoryIds: number[]): Promise<Vendor[]> {
    // Using many-to-many junction table
    return this.model.findAll({
      include: [
        {
          association: 'categories',
          where: { id: categoryIds },
          through: { attributes: [] }
        }
      ]
    });
  }

  
}