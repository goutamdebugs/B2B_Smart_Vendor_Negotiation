import { Controller, Get, Route, Tags, Security, Path } from "tsoa";
import { CategoryService } from "../../services/category/CategoryService";
import { CategoryResponseDto } from "../../dtos/category/CategoryResponseDto";
import { ResponseDto } from "../../dtos/common/ResponseDto";

@Route("categories")
@Tags("Category")
@Security("jwt")
export class CategoryController extends Controller {
  constructor(private categoryService: CategoryService = new CategoryService()) {
    super();
  }

  @Get()
  public async getAll(): Promise<ResponseDto<CategoryResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() => this.categoryService.getAll());
  }

  @Get("{id}")
  public async getById(@Path() id: number): Promise<ResponseDto<CategoryResponseDto | null>> {
    return ResponseDto.ReturnResult(() => this.categoryService.getById(id));
  }
}