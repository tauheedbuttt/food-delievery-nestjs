import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm"

@Entity("ab_tests")
export class ABTest {
  @PrimaryGeneratedColumn()
  id: number

  @Column()
  name: string

  @Column({ type: "text" })
  description: string

  @Column()
  variantA: string

  @Column()
  variantB: string

  @Column({ type: "int", default: 50 })
  trafficSplit: number // percentage for variant B

  @Column({ type: "boolean", default: true })
  isActive: boolean

  @Column({ type: "jsonb", default: {} })
  metrics: {
    variantAConversions: number
    variantBConversions: number
    variantAViews: number
    variantBViews: number
  }

  @Column({ type: "timestamp" })
  startDate: Date

  @Column({ type: "timestamp", nullable: true })
  endDate: Date

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
