// src/services/vendor/VendorService.ts
import { VendorRepo } from "../../repositories/vendor/VendorRepo";
import { mapper } from "../../mapper";
import { VendorResponseDto } from "../../dtos/vendor/VendorResponseDto";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import Vendor from "../../db/models/Vendor";
import { UpdateVendorCategoriesDto } from "../../dtos/vendor/UpdateVendorCategoriesDto";
import { CategoryRepo } from "../../repositories/category/CategoryRepo";
export class VendorService {
  constructor(
    private vendorRepo: VendorRepo = new VendorRepo(),
    private categoryRepo: CategoryRepo = new CategoryRepo(),
  ) {}

  async getProfile(vendorId: number): Promise<VendorResponseDto> {
    const vendor = await this.vendorRepo.findByIdWithCategories(vendorId);
    if (!vendor) throw new UserFriendlyException("Vendor not found", 404);
    return mapper.map(vendor, Vendor, VendorResponseDto);
  }

  async updateCategories(
    vendorId: number,
    dto: UpdateVendorCategoriesDto,
  ): Promise<VendorResponseDto> {
    // Check vendor exists
    const vendor = await this.vendorRepo.findById(vendorId);
    if (!vendor) {
      throw new UserFriendlyException("Vendor not found", 404);
    }

    // Validate all category IDs exist
    const categories = await this.categoryRepo.findByIds(dto.categoryIds);
    if (categories.length !== dto.categoryIds.length) {
      throw new UserFriendlyException("One or more categories invalid", 400);
    }

    // Update vendor-category associations
    await (vendor as any).setCategories(dto.categoryIds);

    // Return updated vendor with categories
    const updated = await this.vendorRepo.findByIdWithCategories(vendorId);
    return mapper.map(updated!, Vendor, VendorResponseDto);
  }
}
