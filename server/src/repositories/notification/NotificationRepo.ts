// src/repositories/notification/NotificationRepo.ts
import { BaseRepo } from "../../repositories/BaseRepo";
import Notification from "../../db/models/Notification";
import { Transaction } from "sequelize";

export class NotificationRepo extends BaseRepo<Notification> {
  constructor() {
    super(Notification);
  }

  async findUnreadByRecipient(
    recipientType: string,
    recipientId: number
  ): Promise<Notification[]> {
    return this.model.findAll({
      where: { recipientType, recipientId, isRead: false },
      order: [['createdAt', 'DESC']]
    });
  }

  async markAsRead(ids: number[]): Promise<void> {
    await this.model.update({ isRead: true }, { where: { id: ids } });
  }

  async findAllForRecipient(
    recipientType: string,
    recipientId: number
  ): Promise<Notification[]> {
    return this.model.findAll({
      where: { recipientType, recipientId },
      order: [['createdAt', 'DESC']]
    });
  }


async createMany(notifications: any[], options?: { transaction?: Transaction }): Promise<Notification[]> {
  return this.model.bulkCreate(notifications, options || {});
}
}