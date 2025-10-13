import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from "typeorm"
import { User } from "./user.entity"
import { Restaurant } from "./restaurant.entity"
import { Order } from "./order.entity"

@Entity("reviews")
export class Review {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => User)
  @JoinColumn({ name: "customer_id" })
  customer: User

  @Column({ name: "customer_id" })
  customerId: number

  @ManyToOne(
    () => Restaurant,
    (restaurant) => restaurant.reviews,
  )
  @JoinColumn({ name: "restaurant_id" })
  restaurant: Restaurant

  @Column({ name: "restaurant_id" })
  restaurantId: number

  @ManyToOne(() => Order)
  @JoinColumn({ name: "order_id" })
  order: Order

  @Column({ name: "order_id" })
  orderId: number

  @Column({ type: "int" })
  rating: number

  @Column({ type: "text", nullable: true })
  comment: string

  @Column({ type: "int", nullable: true })
  deliveryRating: number

  @Column({ type: "int", nullable: true })
  foodRating: number

  @CreateDateColumn()
  createdAt: Date
}
