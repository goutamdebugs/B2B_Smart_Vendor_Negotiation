// src/repositories/negotiation/NegotiationRoomRepo.ts
import { BaseRepo } from "../../repositories/BaseRepo";
import NegotiationRoom , {RoomStatus} from "../../db/models/NegotiationRoom";

export class NegotiationRoomRepo extends BaseRepo<NegotiationRoom> {
  constructor() {
    super(NegotiationRoom);
  }

  async findByQuoteId(quoteId: number): Promise<NegotiationRoom | null> {
    return this.model.findOne({
      where: { quoteId },
      include: ['quote', 'buyer', 'vendor']
    });
  }

  async findActiveRoomByQuoteId(quoteId: number): Promise<NegotiationRoom | null> {
    return this.model.findOne({
      where: { quoteId, status: 'active' }
    });
  }

  async closeRoom(id: number): Promise<void> {
    await this.model.update({ status: RoomStatus.CLOSED }, { where: { id } });
  }
}