import { CategoryRepo } from "../../repositories/category/CategoryRepo";
import { mapper } from "../../mapper";
import { CategoryResponseDto } from "../../dtos/category/CategoryResponseDto";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import Category from "../../db/models/Category";

export class CategoryService {
  constructor(private categoryRepo: CategoryRepo = new CategoryRepo()) {}

  async getAll(): Promise<CategoryResponseDto[]> {
    const categories = await this.categoryRepo.findAll();
    return mapper.mapArray(categories, Category, CategoryResponseDto);
  }

  async getById(id: number): Promise<CategoryResponseDto> {
    const category = await this.categoryRepo.findById(id);
    if (!category) throw new UserFriendlyException("Category not found", 404);
    return mapper.map(category, Category, CategoryResponseDto);
  }
}