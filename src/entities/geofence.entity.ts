import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm"
import { Restaurant } from "./restaurant.entity"

@Entity("geofences")
export class Geofence {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => Restaurant)
  @JoinColumn({ name: "restaurant_id" })
  restaurant: Restaurant

  @Column({ name: "restaurant_id" })
  restaurantId: number

  @Column()
  name: string

  @Column({ type: "jsonb" })
  polygon: Array<{ lat: number; lng: number }>

  @Column({ type: "decimal", precision: 10, scale: 2 })
  deliveryFee: number

  @Column({ type: "int" })
  estimatedDeliveryTime: number // in minutes

  @Column({ type: "boolean", default: true })
  isActive: boolean

  @Column({ type: "int", default: 0 })
  priority: number
}
