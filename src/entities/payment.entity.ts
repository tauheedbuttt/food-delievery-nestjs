import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from "typeorm"
import { Order } from "./order.entity"
import { User } from "./user.entity"

export enum PaymentMethod {
  CREDIT_CARD = "credit_card",
  DEBIT_CARD = "debit_card",
  CASH = "cash",
  WALLET = "wallet",
  UPI = "upi",
}

export enum PaymentStatus {
  PENDING = "pending",
  PROCESSING = "processing",
  COMPLETED = "completed",
  FAILED = "failed",
  REFUNDED = "refunded",
}

@Entity("payments")
export class Payment {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => Order)
  @JoinColumn({ name: "order_id" })
  order: Order

  @Column({ name: "order_id" })
  orderId: number

  @ManyToOne(() => User)
  @JoinColumn({ name: "user_id" })
  user: User

  @Column({ name: "user_id" })
  userId: number

  @Column({ type: "decimal", precision: 10, scale: 2 })
  amount: number

  @Column({
    type: "enum",
    enum: PaymentMethod,
  })
  method: PaymentMethod

  @Column({
    type: "enum",
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  status: PaymentStatus

  @Column({ nullable: true })
  transactionId: string

  @Column({ type: "jsonb", nullable: true })
  metadata: any

  @CreateDateColumn()
  createdAt: Date

  @Column({ type: "timestamp", nullable: true })
  completedAt: Date
}
