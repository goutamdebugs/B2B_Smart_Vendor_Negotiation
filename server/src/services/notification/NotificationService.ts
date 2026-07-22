// src/services/notification/NotificationService.ts
import { NotificationRepo } from "../../repositories/notification/NotificationRepo";
import { mapper } from "../../mapper";
import { NotificationResponseDto } from "../../dtos/notification/NotificationResponseDto";
import { UserFriendlyException } from "../../dtos/common/UserFriendlyException";
import Notification from "../../db/models/Notification";
export class NotificationService {
  constructor(private notificationRepo: NotificationRepo = new NotificationRepo()) {}

  async getUnreadNotifications(
    recipientType: string,
    recipientId: number
  ): Promise<NotificationResponseDto[]> {
    const notifications = await this.notificationRepo.findUnreadByRecipient(recipientType, recipientId);
    return mapper.mapArray(notifications, Notification, NotificationResponseDto);
  }

  async getAllNotifications(
    recipientType: string,
    recipientId: number
  ): Promise<NotificationResponseDto[]> {
    const notifications = await this.notificationRepo.findAllForRecipient(recipientType, recipientId);
    return mapper.mapArray(notifications, Notification, NotificationResponseDto);
  }

  async markAsRead(ids: number[]): Promise<void> {
    await this.notificationRepo.markAsRead(ids);
  }
}