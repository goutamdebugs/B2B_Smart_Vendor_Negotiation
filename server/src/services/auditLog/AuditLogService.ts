// src/services/auditLog/AuditLogService.ts
import { AuditLogRepo } from "../../repositories/auditLog/AuditLogRepo";

export class AuditLogService {
  constructor(private auditLogRepo: AuditLogRepo = new AuditLogRepo()) {}

  async log(params: {
    entityType: string;
    entityId: number;
    action: string;
    performedByType: "buyer" | "vendor" | "system";
    performedById?: number;
    changes?: object;
  }) {
    await this.auditLogRepo.create(params);
  }
}