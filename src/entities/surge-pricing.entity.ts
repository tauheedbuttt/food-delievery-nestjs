import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm"

@Entity("surge_pricing")
export class SurgePricing {
  @PrimaryGeneratedColumn()
  id: number

  @Column()
  zoneName: string

  @Column({ type: "jsonb" })
  zonePolygon: Array<{ lat: number; lng: number }>

  @Column({ type: "decimal", precision: 5, scale: 2 })
  multiplier: number // 1.0 = no surge, 2.0 = 2x price

  @Column({ type: "int" })
  activeOrders: number

  @Column({ type: "int" })
  availableDrivers: number

  @Column({ type: "boolean", default: true })
  isActive: boolean

  @Column({ type: "timestamp" })
  startTime: Date

  @Column({ type: "timestamp", nullable: true })
  endTime: Date

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
