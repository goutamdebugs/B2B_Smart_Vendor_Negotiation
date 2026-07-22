// src/repositories/auditLog/AuditLogRepo.ts
import { BaseRepo } from "../../repositories/BaseRepo";
import AuditLog from "../../db/models/AuditLog";

export class AuditLogRepo extends BaseRepo<AuditLog> {
  constructor() {
    super(AuditLog);
  }
}