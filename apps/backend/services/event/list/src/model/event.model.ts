import { Table, Column, Model, DataType } from 'sequelize-typescript';

@Table({ tableName: 'events', timestamps: false })
export class Event extends Model<Event> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  id!: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  name!: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  image!: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
  })
  date!: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  localization!: string;
}

