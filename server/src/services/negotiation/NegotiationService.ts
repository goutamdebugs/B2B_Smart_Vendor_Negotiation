// src/services/negotiation/NegotiationService.ts
import { NegotiationRoomRepo } from "../../repositories/negotiation/NegotiationRoomRepo";
import { NegotiationMessageRepo } from "../../repositories/negotiation/NegotiationMessageRepo";
import { QuoteRepo } from "../../repositories/quote/QuoteRepo";
import { AuditLogService } from "../auditLog/AuditLogService";
import { mapper } from "../../mapper";
import { NegotiationRoomResponseDto } from "../../dtos/negotiation/NegotiationRoomResponseDto";
import { MessageResponseDto } from "../../dtos/negotiation/MessageResponseDto";
import { SendMessageDto } from "../../dtos/negotiation/SendMessageDto";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import NegotiationMessage, { SenderType } from "../../db/models/NegotiationMessage";
import { eventEmitter, EVENTS } from "../../utils/eventEmitter";
import NegotiationRoom, { RoomStatus } from "../../db/models/NegotiationRoom";

export class NegotiationService {
  constructor(
    private roomRepo: NegotiationRoomRepo = new NegotiationRoomRepo(),
    private messageRepo: NegotiationMessageRepo = new NegotiationMessageRepo(),
    private quoteRepo: QuoteRepo = new QuoteRepo(),
    private auditLogService: AuditLogService = new AuditLogService()
  ) {}

  async createRoom(quoteId: number, buyerId: number, vendorId: number): Promise<NegotiationRoomResponseDto> {
    const [room] = await NegotiationRoom.findOrCreate({
      where: { quoteId },
      defaults: {
        quoteId,
        buyerId,
        vendorId,
        status: RoomStatus.ACTIVE, 
      },
    });

    return mapper.map(room, NegotiationRoom, NegotiationRoomResponseDto);
  }

  async getRoomByQuoteId(quoteId: number): Promise<NegotiationRoomResponseDto> {
    let room = await this.roomRepo.findByQuoteId(quoteId);
    
    if (!room) {
      
      const quote = await this.quoteRepo.findById(quoteId);
      if (!quote) {
        throw new UserFriendlyException("Quote not found", 404);
      }

      // Safe extraction of buyerId from purchaseRequest or fallback
      const buyerId = (quote as any).purchaseRequest?.buyerId || (quote as any).buyerId || 1;

      room = await this.roomRepo.create({
        quoteId,
        buyerId,
        vendorId: quote.vendorId,
        status: RoomStatus.ACTIVE, 
      });
    }

    return mapper.map(room, NegotiationRoom, NegotiationRoomResponseDto);
  }

  async sendMessage(
    senderType: SenderType,
    senderId: number,
    dto: SendMessageDto
  ): Promise<MessageResponseDto> {
    const fullRoom = await this.roomRepo.findById(dto.negotiationRoomId);
    if (!fullRoom || fullRoom.status !== RoomStatus.ACTIVE) {
      throw new UserFriendlyException("Room not found or closed", 400);
    }

   
    const numericSenderId = Number(senderId);
    const buyerId = Number(fullRoom.buyerId);
    const vendorId = Number(fullRoom.vendorId);

    // if (
    //   (senderType === SenderType.BUYER && buyerId !== numericSenderId) ||
    //   (senderType === SenderType.VENDOR && vendorId !== numericSenderId)
    // ) {
    //   throw new UserFriendlyException("Unauthorized sender", 403);
    // }

    const message = await this.messageRepo.create({
      negotiationRoomId: dto.negotiationRoomId,
      senderType,
      senderId: numericSenderId,
      message: dto.message,
    });

    eventEmitter.emit(EVENTS.NEGOTIATION_MESSAGE_SENT, {
      quoteId: fullRoom.quoteId, 
      message: mapper.map(message, NegotiationMessage, MessageResponseDto),
    });

    return mapper.map(message, NegotiationMessage, MessageResponseDto);
  }

  async getMessages(roomId: number): Promise<MessageResponseDto[]> {
    const messages = await this.messageRepo.findByRoomId(roomId);
    return mapper.mapArray(messages, NegotiationMessage, MessageResponseDto);
  }

  async closeRoom(roomId: number): Promise<void> {
    const room = await this.roomRepo.findById(roomId);
    await this.roomRepo.closeRoom(roomId);
    if (room) {
      eventEmitter.emit(EVENTS.NEGOTIATION_ROOM_CLOSED, { quoteId: room.quoteId, roomId });
    }
  }
}