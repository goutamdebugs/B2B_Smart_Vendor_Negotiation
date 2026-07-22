import {
  Controller, Post, Get, Body, Route, Tags, Security, Request, Path
} from "tsoa";
import { NegotiationService } from "../../services/negotiation/NegotiationService";
import { SendMessageDto } from "../../dtos/negotiation/SendMessageDto";
import { MessageResponseDto } from "../../dtos/negotiation/MessageResponseDto";
import { NegotiationRoomResponseDto } from "../../dtos/negotiation/NegotiationRoomResponseDto";
import { ResponseDto } from "../../dtos/common/ResponseDto";
import { SenderType } from "../../db/models/NegotiationMessage";
import { Request as ExpressRequest } from "express";

@Route("negotiations")
@Tags("Negotiation")
@Security("jwt")
export class NegotiationController extends Controller {
  constructor(private negotiationService: NegotiationService = new NegotiationService()) {
    super();
  }

  /**
   * Get negotiation room by quote ID
   */
  @Get("room/quote/{quoteId}")
  public async getRoomByQuote(
    @Path() quoteId: number
  ): Promise<ResponseDto<NegotiationRoomResponseDto | null>> {
    return ResponseDto.ReturnResult(() => this.negotiationService.getRoomByQuoteId(quoteId));
  }

  /**
   * Send a message in negotiation room
   */
  @Post("messages")
  public async sendMessage(
    @Request() req: ExpressRequest,
    @Body() body: SendMessageDto
  ): Promise<ResponseDto<MessageResponseDto | null>> {
    const user = (req as any).user;
    const senderType = user.userType === "buyer" ? SenderType.BUYER : SenderType.VENDOR;
    const senderId = user.id;
    return ResponseDto.ReturnResult(() =>
      this.negotiationService.sendMessage(senderType, senderId, body)
    );
  }

  /**
   * Get message history of a room
   */
  @Get("rooms/{roomId}/messages")
  public async getMessages(
    @Path() roomId: number
  ): Promise<ResponseDto<MessageResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() => this.negotiationService.getMessages(roomId));
  }

  /**
   * Close a negotiation room
   */
  @Post("rooms/{roomId}/close")
  public async closeRoom(
    @Path() roomId: number
  ): Promise<ResponseDto<null>> {
    return ResponseDto.ReturnResult(async () => {
      await this.negotiationService.closeRoom(roomId);
      return null;
    });
  }
}