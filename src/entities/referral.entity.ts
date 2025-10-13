import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from "typeorm"
import { User } from "./user.entity"

export enum ReferralStatus {
  PENDING = "pending",
  COMPLETED = "completed",
  EXPIRED = "expired",
}

@Entity("referrals")
export class Referral {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => User)
  @JoinColumn({ name: "referrer_id" })
  referrer: User

  @Column({ name: "referrer_id" })
  referrerId: number

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "referred_id" })
  referred: User

  @Column({ name: "referred_id", nullable: true })
  referredId: number

  @Column({ unique: true })
  code: string

  @Column({
    type: "enum",
    enum: ReferralStatus,
    default: ReferralStatus.PENDING,
  })
  status: ReferralStatus

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  rewardAmount: number

  @CreateDateColumn()
  createdAt: Date

  @Column({ type: "timestamp", nullable: true })
  completedAt: Date
}
