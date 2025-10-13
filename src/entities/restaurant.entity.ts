import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm"
import { MenuItem } from "./menu-item.entity"
import { Order } from "./order.entity"
import { Review } from "./review.entity"

@Entity("restaurants")
export class Restaurant {
  @PrimaryGeneratedColumn()
  id: number

  @Column()
  name: string

  @Column()
  address: string

  @Column({ type: "decimal", precision: 3, scale: 2, default: 0 })
  rating: number

  @Column({ type: "decimal", precision: 10, scale: 7, nullable: true })
  latitude: number

  @Column({ type: "decimal", precision: 10, scale: 7, nullable: true })
  longitude: number

  @Column({ nullable: true })
  phone: string

  @Column({ nullable: true })
  email: string

  @Column({ type: "text", nullable: true })
  description: string

  @Column({ nullable: true })
  imageUrl: string

  @Column({ default: true })
  isOpen: boolean

  @Column({ default: true })
  isActive: boolean

  @Column({ type: "time", nullable: true })
  openingTime: string

  @Column({ type: "time", nullable: true })
  closingTime: string

  @Column({ type: "decimal", precision: 10, scale: 2, default: 0 })
  minimumOrder: number

  @Column({ type: "decimal", precision: 10, scale: 2, default: 0 })
  deliveryFee: number

  @Column({ type: "int", default: 30 })
  estimatedDeliveryTime: number

  @Column({ type: "simple-array", nullable: true })
  cuisineTypes: string[]

  @Column({ type: "int", default: 0 })
  totalOrders: number

  @OneToMany(
    () => MenuItem,
    (menuItem) => menuItem.restaurant,
  )
  menuItems: MenuItem[]

  @OneToMany(
    () => Order,
    (order) => order.restaurant,
  )
  orders: Order[]

  @OneToMany(
    () => Review,
    (review) => review.restaurant,
  )
  reviews: Review[]
}
