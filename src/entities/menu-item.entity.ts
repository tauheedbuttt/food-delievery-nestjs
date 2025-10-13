import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm"
import { Restaurant } from "./restaurant.entity"

@Entity("menu_items")
export class MenuItem {
  @PrimaryGeneratedColumn()
  id: number

  @Column()
  name: string

  @Column({ type: "decimal", precision: 10, scale: 2 })
  price: number

  @Column({ type: "text", nullable: true })
  description: string

  @ManyToOne(
    () => Restaurant,
    (restaurant) => restaurant.menuItems,
  )
  @JoinColumn({ name: "restaurant_id" })
  restaurant: Restaurant

  @Column({ name: "restaurant_id" })
  restaurantId: number
}
