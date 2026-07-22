import {
  Controller, Get, Route, Tags, Security, Request,
  Body,
  Put
} from "tsoa";
import { VendorService } from "../../services/vendor/VendorService";
import { VendorResponseDto } from "../../dtos/vendor/VendorResponseDto";
import { ResponseDto } from "../../dtos/common/ResponseDto";
import { Request as ExpressRequest } from "express";
import { UpdateVendorCategoriesDto } from "../../dtos/vendor/UpdateVendorCategoriesDto";

@Route("vendor")
@Tags("Vendor")
@Security("jwt")
export class VendorController extends Controller {
  constructor(private vendorService: VendorService = new VendorService()) {
    super();
  }

  /**
   * Get vendor profile
   */
 @Get("profile")
public async getProfile(@Request() req: ExpressRequest): Promise<VendorResponseDto> {
  const vendorId = (req as any).user.id;
  return this.vendorService.getProfile(vendorId);
}
  @Put("categories")
  public async updateCategories(
    @Request() req: ExpressRequest,
    @Body() body: UpdateVendorCategoriesDto
  ): Promise<VendorResponseDto> {
    const vendorId = (req as any).user.id;
    return this.vendorService.updateCategories(vendorId, body);
  }
}