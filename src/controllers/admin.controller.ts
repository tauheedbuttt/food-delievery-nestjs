import { Controller, Get, Param } from "@nestjs/common"
import type { AdminAnalyticsService } from "../services/admin-analytics.service"
import type { OrderStatus } from "../entities/order.entity"

@Controller("admin")
export class AdminController {
  constructor(private readonly adminAnalyticsService: AdminAnalyticsService) {}

  @Get("dashboard")
  async getDashboard(startDate?: string, endDate?: string) {
    const start = startDate ? new Date(startDate) : undefined
    const end = endDate ? new Date(endDate) : undefined
    return await this.adminAnalyticsService.getDashboardStats(start, end)
  }

  @Get("orders/filter")
  async getFilteredOrders(
    status?: OrderStatus,
    restaurantId?: string,
    customerId?: string,
    startDate?: string,
    endDate?: string,
    minAmount?: string,
    maxAmount?: string,
  ) {
    return await this.adminAnalyticsService.getOrdersWithFilters({
      status,
      restaurantId: restaurantId ? Number.parseInt(restaurantId) : undefined,
      customerId: customerId ? Number.parseInt(customerId) : undefined,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      minAmount: minAmount ? Number.parseFloat(minAmount) : undefined,
      maxAmount: maxAmount ? Number.parseFloat(maxAmount) : undefined,
    })
  }

  @Get("restaurants/:id/performance")
  async getRestaurantPerformance(@Param("id") id: string, startDate: string, endDate: string) {
    return await this.adminAnalyticsService.getRestaurantPerformance(
      Number.parseInt(id),
      new Date(startDate),
      new Date(endDate),
    )
  }
}
