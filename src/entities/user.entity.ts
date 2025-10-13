import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm"
import { Order } from "./order.entity"
import { Delivery } from "./delivery.entity"

export enum UserRole {
  CUSTOMER = "customer",
  DRIVER = "driver",
  ADMIN = "admin",
}

@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  id: number

  @Column()
  name: string

  @Column({ unique: true })
  email: string

  @Column({
    type: "enum",
    enum: UserRole,
    default: UserRole.CUSTOMER,
  })
  role: UserRole

  @OneToMany(
    () => Order,
    (order) => order.customer,
  )
  orders: Order[]

  @OneToMany(
    () => Delivery,
    (delivery) => delivery.driver,
  )
  deliveries: Delivery[]
}
