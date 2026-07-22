// src/repositories/BaseRepo.ts
import { Transaction } from "sequelize";
import { Model, ModelCtor } from "sequelize-typescript";

export abstract class BaseRepo<T extends Model> {
  protected model: ModelCtor<T>;

  constructor(model: ModelCtor<T>) {
    this.model = model;
  }

  async findAll(): Promise<T[]> {
    return this.model.findAll({ order: [['createdAt', 'DESC']] });
  }

  async findById(id: number): Promise<T | null> {
    return this.model.findByPk(id);
  }


async create(data: any, transaction?: Transaction): Promise<T> {
  return await this.model.create(data, { transaction });
}

}