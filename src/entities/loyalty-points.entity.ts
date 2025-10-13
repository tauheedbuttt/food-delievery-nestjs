import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from "typeorm"
import { User } from "./user.entity"
import { Order } from "./order.entity"

export enum PointTransactionType {
  EARNED = "earned",
  REDEEMED = "redeemed",
  EXPIRED = "expired",
  BONUS = "bonus",
}

@Entity("loyalty_points")
export class LoyaltyPoints {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => User)
  @JoinColumn({ name: "user_id" })
  user: User

  @Column({ name: "user_id" })
  userId: number

  @Column({ type: "int" })
  points: number

  @Column({
    type: "enum",
    enum: PointTransactionType,
  })
  type: PointTransactionType

  @ManyToOne(() => Order, { nullable: true })
  @JoinColumn({ name: "order_id" })
  order: Order

  @Column({ name: "order_id", nullable: true })
  orderId: number

  @Column({ type: "text", nullable: true })
  description: string

  @CreateDateColumn()
  createdAt: Date
}
