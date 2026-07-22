// src/services/buyer/BuyerService.ts
import { BuyerRepo } from "../../repositories/buyer/BuyerRepo";
import { mapper } from "../../mapper";
import { BuyerResponseDto } from "../../dtos/buyer/BuyerResponseDto";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import Buyer from "../../db/models/Buyer";

export class BuyerService {
  constructor(private buyerRepo: BuyerRepo = new BuyerRepo()) {}

  async getProfile(buyerId: number): Promise<BuyerResponseDto> {
    const buyer = await this.buyerRepo.findByIdWithCompany(buyerId);
    if (!buyer) throw new UserFriendlyException("Buyer not found", 404);
    return mapper.map(buyer, Buyer, BuyerResponseDto);
  }
}