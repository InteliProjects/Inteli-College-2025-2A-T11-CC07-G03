// src/model/ticket.model.ts
import { Table, Column, Model, DataType } from 'sequelize-typescript';
import { InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';

@Table({
  tableName: 'tickets',
  schema: 'public',
  freezeTableName: true,
  timestamps: false,
})
export class Ticket extends Model<
  InferAttributes<Ticket>,
  InferCreationAttributes<Ticket>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: CreationOptional<number>;

  @Column({ type: DataType.STRING(50), allowNull: false })
  declare status: string;

  // no banco é id_user_associado
  @Column({ field: 'id_user_associado', type: DataType.INTEGER, allowNull: false })
  declare id_user_associado: number;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare event: string;

  @Column({ type: DataType.STRING(50), allowNull: false })
  declare tipo_ingresso: string;

  @Column({ type: DataType.DECIMAL(10,2), allowNull: false })
  declare preco: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare descricao: CreationOptional<string | null>;

  @Column({ type: DataType.STRING(100), allowNull: true })
  declare local: CreationOptional<string | null>;
}
