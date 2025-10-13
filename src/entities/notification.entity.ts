import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from "typeorm"
import { User } from "./user.entity"

export enum NotificationType {
  ORDER_PLACED = "order_placed",
  ORDER_ACCEPTED = "order_accepted",
  ORDER_READY = "order_ready",
  DRIVER_ASSIGNED = "driver_assigned",
  OUT_FOR_DELIVERY = "out_for_delivery",
  DELIVERED = "delivered",
  CANCELLED = "cancelled",
  PROMOTION = "promotion",
  SYSTEM = "system",
}

@Entity("notifications")
export class Notification {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => User)
  @JoinColumn({ name: "user_id" })
  user: User

  @Column({ name: "user_id" })
  userId: number

  @Column({
    type: "enum",
    enum: NotificationType,
  })
  type: NotificationType

  @Column()
  title: string

  @Column({ type: "text" })
  message: string

  @Column({ type: "jsonb", nullable: true })
  data: any

  @Column({ default: false })
  isRead: boolean

  @CreateDateColumn()
  createdAt: Date
}
