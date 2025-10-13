import { Controller, Get, Post, Put, Body } from "@nestjs/common"
import type { KDSService } from "../services/kds.service"
import type { KDSOrderStatus, KDSStation } from "../entities/kds-order.entity"

@Controller("kds")
export class KDSController {
  constructor(private readonly kdsService: KDSService) {}

  @Post("orders/:orderId/send")
  async sendOrderToKDS(orderId: string) {
    return await this.kdsService.sendOrderToKDS(Number.parseInt(orderId))
  }

  @Put("orders/:id/status")
  async updateKDSOrderStatus(id: string, @Body("status") status: KDSOrderStatus) {
    return await this.kdsService.updateKDSOrderStatus(Number.parseInt(id), status)
  }

  @Get("restaurants/:restaurantId/station/:station")
  async getKDSOrdersByStation(restaurantId: string, station: KDSStation) {
    return await this.kdsService.getKDSOrdersByStation(Number.parseInt(restaurantId), station)
  }

  @Get("restaurants/:restaurantId/orders")
  async getKDSOrdersByRestaurant(restaurantId: string) {
    return await this.kdsService.getKDSOrdersByRestaurant(Number.parseInt(restaurantId))
  }
}
