import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm"

export enum AnalyticsEventType {
  ORDER_PLACED = "order_placed",
  ORDER_COMPLETED = "order_completed",
  ORDER_CANCELLED = "order_cancelled",
  USER_REGISTERED = "user_registered",
  RESTAURANT_VIEW = "restaurant_view",
  SEARCH_PERFORMED = "search_performed",
  PAYMENT_COMPLETED = "payment_completed",
  PAYMENT_FAILED = "payment_failed",
}

@Entity("analytics")
export class Analytics {
  @PrimaryGeneratedColumn()
  id: number

  @Column({
    type: "enum",
    enum: AnalyticsEventType,
  })
  eventType: AnalyticsEventType

  @Column({ nullable: true })
  userId: number

  @Column({ nullable: true })
  restaurantId: number

  @Column({ nullable: true })
  orderId: number

  @Column({ type: "jsonb", nullable: true })
  metadata: any

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  revenue: number

  @CreateDateColumn()
  createdAt: Date
}
