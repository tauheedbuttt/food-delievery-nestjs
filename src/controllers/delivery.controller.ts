import { Controller, Get, Post, Put, Delete, Body, Patch } from "@nestjs/common"
import type { DeliveryService } from "../services/delivery.service"
import type { Delivery, DeliveryStatus } from "../entities/delivery.entity"

@Controller("deliveries")
export class DeliveryController {
  constructor(private readonly deliveryService: DeliveryService) {}

  @Get()
  async findAll(): Promise<Delivery[]> {
    return this.deliveryService.findAll()
  }

  @Get(":id")
  async findOne(id: string): Promise<Delivery> {
    return this.deliveryService.findOne(Number.parseInt(id))
  }

  @Get("driver/:driverId")
  async findByDriver(driverId: string): Promise<Delivery[]> {
    return this.deliveryService.findByDriver(Number.parseInt(driverId))
  }

  @Post()
  async create(@Body() deliveryData: Partial<Delivery>): Promise<Delivery> {
    return this.deliveryService.create(deliveryData);
  }

  @Patch(":id/status")
  async updateStatus(id: string, @Body() statusData: { status: DeliveryStatus }): Promise<Delivery> {
    return this.deliveryService.updateDeliveryStatus(Number.parseInt(id), statusData.status)
  }

  @Put(":id")
  async update(id: string, @Body() deliveryData: Partial<Delivery>): Promise<Delivery> {
    return this.deliveryService.update(Number.parseInt(id), deliveryData)
  }

  @Delete(":id")
  async remove(id: string): Promise<void> {
    return this.deliveryService.remove(Number.parseInt(id))
  }
}
