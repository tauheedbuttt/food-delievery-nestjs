import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from "typeorm"
import { User } from "./user.entity"
import { Order } from "./order.entity"

@Entity("chat_messages")
export class ChatMessage {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => Order)
  @JoinColumn({ name: "order_id" })
  order: Order

  @Column({ name: "order_id" })
  orderId: number

  @ManyToOne(() => User)
  @JoinColumn({ name: "sender_id" })
  sender: User

  @Column({ name: "sender_id" })
  senderId: number

  @Column({ type: "text" })
  message: string

  @Column({ default: false })
  isRead: boolean

  @CreateDateColumn()
  createdAt: Date
}
