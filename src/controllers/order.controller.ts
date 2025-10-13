import { Controller, Get, Post, Put, Delete, Patch, Body } from "@nestjs/common"
import type { OrderService } from "../services/order.service"
import type { Order, OrderStatus } from "../entities/order.entity"

@Controller("orders")
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  async findAll(): Promise<Order[]> {
    return this.orderService.findAll()
  }

  @Get(":id")
  async findOne(id: string): Promise<Order> {
    return this.orderService.findOne(Number.parseInt(id))
  }

  @Post()
  async create(@Body() orderData: Partial<Order>): Promise<Order> {
    return this.orderService.create(orderData)
  }

  @Post("place")
  async placeOrder(@Body() orderData: {
    customerId: number
    restaurantId: number
    items: Array<{ menuItemId: number; quantity: number }>
    distance: number
  }): Promise<Order> {
    return this.orderService.placeOrder(
      orderData.customerId,
      orderData.restaurantId,
      orderData.items,
      orderData.distance,
    )
  }

  @Patch(":id/status")
  async updateStatus(id: string, @Body() statusData: { status: OrderStatus }): Promise<Order> {
    return this.orderService.updateOrderStatus(Number.parseInt(id), statusData.status)
  }

  @Put(":id")
  async update(id: string, @Body() orderData: Partial<Order>): Promise<Order> {
    return this.orderService.update(Number.parseInt(id), orderData)
  }

  @Delete(":id")
  async remove(id: string): Promise<void> {
    return this.orderService.remove(Number.parseInt(id))
  }
}
