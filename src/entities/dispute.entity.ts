import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm"
import { Order } from "./order.entity"
import { User } from "./user.entity"

export enum DisputeStatus {
  OPEN = "open",
  INVESTIGATING = "investigating",
  RESOLVED = "resolved",
  REJECTED = "rejected",
}

export enum DisputeType {
  WRONG_ORDER = "wrong_order",
  MISSING_ITEMS = "missing_items",
  QUALITY_ISSUE = "quality_issue",
  LATE_DELIVERY = "late_delivery",
  DRIVER_BEHAVIOR = "driver_behavior",
  OVERCHARGE = "overcharge",
  OTHER = "other",
}

@Entity("disputes")
export class Dispute {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => Order)
  @JoinColumn({ name: "order_id" })
  order: Order

  @Column({ name: "order_id" })
  orderId: number

  @ManyToOne(() => User)
  @JoinColumn({ name: "customer_id" })
  customer: User

  @Column({ name: "customer_id" })
  customerId: number

  @Column({
    type: "enum",
    enum: DisputeType,
  })
  type: DisputeType

  @Column({ type: "text" })
  description: string

  @Column({ type: "jsonb", nullable: true })
  evidence: {
    photos: string[]
    videos: string[]
    additionalInfo: string
  }

  @Column({
    type: "enum",
    enum: DisputeStatus,
    default: DisputeStatus.OPEN,
  })
  status: DisputeStatus

  @Column({ type: "text", nullable: true })
  resolution: string

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  refundAmount: number

  @Column({ type: "int", nullable: true })
  assignedToAdminId: number

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
