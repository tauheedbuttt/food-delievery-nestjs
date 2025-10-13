import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToOne, JoinColumn, CreateDateColumn } from "typeorm"
import { User } from "./user.entity"
import { Restaurant } from "./restaurant.entity"
import { Delivery } from "./delivery.entity"

export enum OrderStatus {
  PENDING = "pending",
  ACCEPTED = "accepted",
  DELIVERING = "delivering",
  DELIVERED = "delivered",
  CANCELLED = "cancelled",
}

@Entity("orders")
export class Order {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(
    () => User,
    (user) => user.orders,
  )
  @JoinColumn({ name: "customer_id" })
  customer: User

  @Column({ name: "customer_id" })
  customerId: number

  @ManyToOne(
    () => Restaurant,
    (restaurant) => restaurant.orders,
  )
  @JoinColumn({ name: "restaurant_id" })
  restaurant: Restaurant

  @Column({ name: "restaurant_id" })
  restaurantId: number

  @Column({ type: "jsonb" })
  items: Array<{ menuItemId: number; quantity: number; name: string; price: number }>

  @Column({ type: "decimal", precision: 10, scale: 2 })
  totalPrice: number

  @Column({
    type: "enum",
    enum: OrderStatus,
    default: OrderStatus.PENDING,
  })
  status: OrderStatus

  @CreateDateColumn()
  createdAt: Date

  @OneToOne(
    () => Delivery,
    (delivery) => delivery.order,
  )
  delivery: Delivery
}
