import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from "typeorm"
import { User } from "./user.entity"
import { Order } from "./order.entity"

export enum FraudRiskLevel {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  CRITICAL = "critical",
}

@Entity("fraud_detections")
export class FraudDetection {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => User)
  @JoinColumn({ name: "user_id" })
  user: User

  @Column({ name: "user_id" })
  userId: number

  @ManyToOne(() => Order, { nullable: true })
  @JoinColumn({ name: "order_id" })
  order: Order

  @Column({ name: "order_id", nullable: true })
  orderId: number

  @Column({
    type: "enum",
    enum: FraudRiskLevel,
  })
  riskLevel: FraudRiskLevel

  @Column({ type: "decimal", precision: 5, scale: 2 })
  riskScore: number // 0-100

  @Column({ type: "jsonb" })
  indicators: {
    multipleFailedPayments: boolean
    unusualOrderPattern: boolean
    suspiciousLocation: boolean
    velocityCheck: boolean
    deviceFingerprint: string
    ipAddress: string
    accountAge: number
  }

  @Column({ type: "text" })
  reason: string

  @Column({ type: "boolean", default: false })
  isBlocked: boolean

  @Column({ type: "boolean", default: false })
  isReviewed: boolean

  @CreateDateColumn()
  detectedAt: Date
}
