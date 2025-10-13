import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from "typeorm"
import { User } from "./user.entity"

@Entity("driver_locations")
export class DriverLocation {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => User)
  @JoinColumn({ name: "driver_id" })
  driver: User

  @Column({ name: "driver_id" })
  driverId: number

  @Column({ type: "decimal", precision: 10, scale: 7 })
  latitude: number

  @Column({ type: "decimal", precision: 10, scale: 7 })
  longitude: number

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  speed: number

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  heading: number

  @Column({ default: true })
  isOnline: boolean

  @CreateDateColumn()
  createdAt: Date
}
