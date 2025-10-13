import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm"

export enum WebhookEvent {
  ORDER_CREATED = "order.created",
  ORDER_UPDATED = "order.updated",
  ORDER_CANCELLED = "order.cancelled",
  DELIVERY_STARTED = "delivery.started",
  DELIVERY_COMPLETED = "delivery.completed",
  PAYMENT_COMPLETED = "payment.completed",
  PAYMENT_FAILED = "payment.failed",
}

@Entity("webhooks")
export class Webhook {
  @PrimaryGeneratedColumn()
  id: number

  @Column()
  url: string

  @Column({
    type: "enum",
    enum: WebhookEvent,
    array: true,
  })
  events: WebhookEvent[]

  @Column({ type: "boolean", default: true })
  isActive: boolean

  @Column({ nullable: true })
  secret: string

  @Column({ type: "int", default: 0 })
  failureCount: number

  @Column({ type: "timestamp", nullable: true })
  lastTriggeredAt: Date

  @CreateDateColumn()
  createdAt: Date
}
