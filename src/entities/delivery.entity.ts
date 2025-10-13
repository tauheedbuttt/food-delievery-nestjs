import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToOne, JoinColumn } from "typeorm"
import { User } from "./user.entity"
import { Order } from "./order.entity"

export enum DeliveryStatus {
  ASSIGNED = "assigned",
  PICKED_UP = "picked_up",
  IN_TRANSIT = "in_transit",
  DELIVERED = "delivered",
  FAILED = "failed",
}

@Entity("deliveries")
export class Delivery {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(
    () => User,
    (user) => user.deliveries,
  )
  @JoinColumn({ name: "driver_id" })
  driver: User

  @Column({ name: "driver_id" })
  driverId: number

  @OneToOne(
    () => Order,
    (order) => order.delivery,
  )
  @JoinColumn({ name: "order_id" })
  order: Order

  @Column({ name: "order_id" })
  orderId: number

  @Column({ type: "timestamp", nullable: true })
  pickupTime: Date

  @Column({ type: "timestamp", nullable: true })
  deliveryTime: Date

  @Column({
    type: "enum",
    enum: DeliveryStatus,
    default: DeliveryStatus.ASSIGNED,
  })
  status: DeliveryStatus

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  deliveryFee: number

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  distance: number
}
