// src/repositories/negotiation/NegotiationMessageRepo.ts
import { BaseRepo } from "../../repositories/BaseRepo";
import NegotiationMessage from "../../db/models/NegotiationMessage";

export class NegotiationMessageRepo extends BaseRepo<NegotiationMessage> {
  constructor() {
    super(NegotiationMessage);
  }

  async findByRoomId(negotiationRoomId: number): Promise<NegotiationMessage[]> {
    return this.model.findAll({
      where: { negotiationRoomId },
      order: [['createdAt', 'ASC']]
    });
  }

  async markAsRead(messageIds: number[]): Promise<void> {
    await this.model.update(
      { readAt: new Date() },
      { where: { id: messageIds } }
    );
  }
}