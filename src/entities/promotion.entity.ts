import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from "typeorm"
import { Restaurant } from "./restaurant.entity"

export enum PromotionType {
  PERCENTAGE = "percentage",
  FIXED_AMOUNT = "fixed_amount",
  FREE_DELIVERY = "free_delivery",
  BUY_ONE_GET_ONE = "bogo",
}

@Entity("promotions")
export class Promotion {
  @PrimaryGeneratedColumn()
  id: number

  @Column()
  code: string

  @Column()
  description: string

  @Column({
    type: "enum",
    enum: PromotionType,
  })
  type: PromotionType

  @Column({ type: "decimal", precision: 10, scale: 2 })
  value: number

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  minOrderAmount: number

  @Column({ type: "int", nullable: true })
  maxUses: number

  @Column({ type: "int", default: 0 })
  currentUses: number

  @Column({ type: "timestamp" })
  startDate: Date

  @Column({ type: "timestamp" })
  endDate: Date

  @Column({ default: true })
  isActive: boolean

  @ManyToOne(() => Restaurant, { nullable: true })
  @JoinColumn({ name: "restaurant_id" })
  restaurant: Restaurant

  @Column({ name: "restaurant_id", nullable: true })
  restaurantId: number

  @CreateDateColumn()
  createdAt: Date
}
