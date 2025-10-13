import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, UpdateDateColumn } from "typeorm"
import { Restaurant } from "./restaurant.entity"
import { MenuItem } from "./menu-item.entity"

@Entity("inventory")
export class Inventory {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => Restaurant)
  @JoinColumn({ name: "restaurant_id" })
  restaurant: Restaurant

  @Column({ name: "restaurant_id" })
  restaurantId: number

  @ManyToOne(() => MenuItem, { nullable: true })
  @JoinColumn({ name: "menu_item_id" })
  menuItem: MenuItem

  @Column({ name: "menu_item_id", nullable: true })
  menuItemId: number

  @Column()
  ingredientName: string

  @Column({ type: "decimal", precision: 10, scale: 2 })
  quantity: number

  @Column()
  unit: string // kg, liters, pieces, etc.

  @Column({ type: "decimal", precision: 10, scale: 2 })
  reorderLevel: number

  @Column({ type: "decimal", precision: 10, scale: 2 })
  reorderQuantity: number

  @Column({ type: "boolean", default: true })
  isAvailable: boolean

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  costPerUnit: number

  @UpdateDateColumn()
  lastUpdated: Date
}
