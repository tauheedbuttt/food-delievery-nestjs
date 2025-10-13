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
import { Restaurant } from "./restaurant.entity"

export enum KDSOrderStatus {
  NEW = "new",
  PREPARING = "preparing",
  READY = "ready",
  PICKED_UP = "picked_up",
  CANCELLED = "cancelled",
}

export enum KDSStation {
  GRILL = "grill",
  FRY = "fry",
  SALAD = "salad",
  DRINKS = "drinks",
  DESSERT = "dessert",
  ASSEMBLY = "assembly",
}

@Entity("kds_orders")
export class KDSOrder {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => Order)
  @JoinColumn({ name: "order_id" })
  order: Order

  @Column({ name: "order_id" })
  orderId: number

  @ManyToOne(() => Restaurant)
  @JoinColumn({ name: "restaurant_id" })
  restaurant: Restaurant

  @Column({ name: "restaurant_id" })
  restaurantId: number

  @Column({
    type: "enum",
    enum: KDSOrderStatus,
    default: KDSOrderStatus.NEW,
  })
  status: KDSOrderStatus

  @Column({
    type: "enum",
    enum: KDSStation,
  })
  station: KDSStation

  @Column({ type: "jsonb" })
  items: Array<{
    name: string
    quantity: number
    modifications: string[]
    specialInstructions: string
  }>

  @Column({ type: "int", default: 0 })
  preparationTime: number // in minutes

  @Column({ type: "int", default: 0 })
  priority: number // higher number = higher priority

  @Column({ type: "boolean", default: false })
  isUrgent: boolean

  @Column({ type: "timestamp", nullable: true })
  startedAt: Date

  @Column({ type: "timestamp", nullable: true })
  completedAt: Date

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
