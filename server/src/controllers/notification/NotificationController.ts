import {
  Controller, Get, Post, Body, Route, Tags, Security, Request
} from "tsoa";
import { NotificationService } from "../../services/notification/NotificationService";
import { NotificationResponseDto } from "../../dtos/notification/NotificationResponseDto";
import { ResponseDto } from "../../dtos/common/ResponseDto";
import { Request as ExpressRequest } from "express";

@Route("notifications")
@Tags("Notification")
@Security("jwt")
export class NotificationController extends Controller {
  constructor(
    private notificationService: NotificationService = new NotificationService()
  ) {
    super();
  }

  /**
   * Get unread notifications for logged-in user
   */
  @Get("unread")
  public async getUnread(
    @Request() req: ExpressRequest
  ): Promise<ResponseDto<NotificationResponseDto[] | null>> {
    const user = (req as any).user;
    return ResponseDto.ReturnResult(() =>
      this.notificationService.getUnreadNotifications(user.userType, user.id)
    );
  }

  /**
   * Get all notifications
   */
  @Get()
  public async getAll(
    @Request() req: ExpressRequest
  ): Promise<ResponseDto<NotificationResponseDto[] | null>> {
    const user = (req as any).user;
    return ResponseDto.ReturnResult(() =>
      this.notificationService.getAllNotifications(user.userType, user.id)
    );
  }

  /**
   * Mark notifications as read
   */
  @Post("mark-read")
  public async markAsRead(
    @Body() body: { ids: number[] }
  ): Promise<ResponseDto<null>> {
    return ResponseDto.ReturnResult(async () => {
      await this.notificationService.markAsRead(body.ids);
      return null;
    });
  }
}