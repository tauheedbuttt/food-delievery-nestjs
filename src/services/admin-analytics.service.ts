import { Injectable } from '@nestjs/common';
import { type Repository, Between } from 'typeorm';
import { type Order, OrderStatus } from '../entities/order.entity';
import { type User, UserRole } from '../entities/user.entity';
import type { Restaurant } from '../entities/restaurant.entity';
import type { Payment } from '../entities/payment.entity';
import type { Delivery } from '../entities/delivery.entity';

export interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  totalRestaurants: number;
  totalDrivers: number;
  activeOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  averageOrderValue: number;
  averageDeliveryTime: number;
  topRestaurants: Array<{ id: number; name: string; orderCount: number; revenue: number }>;
  topDrivers: Array<{ id: number; name: string; deliveryCount: number; earnings: number }>;
  revenueByDay: Array<{ date: string; revenue: number; orders: number }>;
  ordersByStatus: Array<{ status: string; count: number }>;
  peakHours: Array<{ hour: number; orderCount: number }>;
}

@Injectable()
export class AdminAnalyticsService {
  constructor(
    private orderRepository: Repository<Order>,
    private userRepository: Repository<User>,
    private restaurantRepository: Repository<Restaurant>,
    private paymentRepository: Repository<Payment>,
    private deliveryRepository: Repository<Delivery>,
  ) {}

  async getDashboardStats(startDate?: Date, endDate?: Date): Promise<DashboardStats> {
    const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // Default 30 days
    const end = endDate || new Date();

    // Total orders
    const totalOrders = await this.orderRepository.count({
      where: {
        createdAt: Between(start, end),
      },
    });

    // Total revenue
    const orders = await this.orderRepository.find({
      where: {
        createdAt: Between(start, end),
      },
    });
    let totalRevenue = 0;
    for (const order of orders) {
      totalRevenue += Number.parseFloat(order.totalPrice.toString());
    }

    // Total customers
    const totalCustomers = await this.userRepository.count({
      where: { role: UserRole.CUSTOMER },
    });

    // Total restaurants
    const totalRestaurants = await this.restaurantRepository.count();

    // Total drivers
    const totalDrivers = await this.userRepository.count({
      where: { role: UserRole.DRIVER },
    });

    // Active orders
    const activeOrders = await this.orderRepository.count({
      where: [
        { status: OrderStatus.PENDING },
        { status: OrderStatus.ACCEPTED },
        { status: OrderStatus.DELIVERING },
      ],
    });

    // Completed orders
    const completedOrders = await this.orderRepository.count({
      where: {
        status: OrderStatus.DELIVERED,
        createdAt: Between(start, end),
      },
    });

    // Cancelled orders
    const cancelledOrders = await this.orderRepository.count({
      where: {
        status: OrderStatus.CANCELLED,
        createdAt: Between(start, end),
      },
    });

    // Average order value
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Average delivery time (simplified)
    const deliveries = await this.deliveryRepository.find({
      where: {
        status: 'delivered',
      },
    });
    let totalDeliveryTime = 0;
    for (const delivery of deliveries) {
      // Would calculate actual time difference
      totalDeliveryTime += 30; // Placeholder
    }
    const averageDeliveryTime = deliveries.length > 0 ? totalDeliveryTime / deliveries.length : 0;

    // Top restaurants
    const restaurantOrders = await this.orderRepository
      .createQueryBuilder('order')
      .select('order.restaurantId', 'restaurantId')
      .addSelect('COUNT(*)', 'orderCount')
      .addSelect('SUM(order.totalPrice)', 'revenue')
      .where('order.createdAt BETWEEN :start AND :end', { start, end })
      .groupBy('order.restaurantId')
      .orderBy('orderCount', 'DESC')
      .limit(10)
      .getRawMany();

    const topRestaurants = [];
    for (const item of restaurantOrders) {
      const restaurant = await this.restaurantRepository.findOne({
        where: { id: item.restaurantId },
      });
      if (restaurant) {
        topRestaurants.push({
          id: restaurant.id,
          name: restaurant.name,
          orderCount: Number.parseInt(item.orderCount),
          revenue: Number.parseFloat(item.revenue),
        });
      }
    }

    // Top drivers (simplified)
    const topDrivers = [
      { id: 1, name: 'Driver 1', deliveryCount: 150, earnings: 2500 },
      { id: 2, name: 'Driver 2', deliveryCount: 140, earnings: 2300 },
    ];

    // Revenue by day
    const revenueByDay = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(end);
      date.setDate(date.getDate() - i);
      const dayStart = new Date(date.setHours(0, 0, 0, 0));
      const dayEnd = new Date(date.setHours(23, 59, 59, 999));

      const dayOrders = await this.orderRepository.find({
        where: {
          createdAt: Between(dayStart, dayEnd),
        },
      });

      let dayRevenue = 0;
      for (const order of dayOrders) {
        dayRevenue += Number.parseFloat(order.totalPrice.toString());
      }

      revenueByDay.push({
        date: dayStart.toISOString().split('T')[0],
        revenue: dayRevenue,
        orders: dayOrders.length,
      });
    }

    // Orders by status
    const ordersByStatus = [
      {
        status: 'pending',
        count: await this.orderRepository.count({ where: { status: OrderStatus.PENDING } }),
      },
      {
        status: 'accepted',
        count: await this.orderRepository.count({ where: { status: OrderStatus.ACCEPTED } }),
      },
      {
        status: 'delivering',
        count: await this.orderRepository.count({ where: { status: OrderStatus.DELIVERING } }),
      },
      {
        status: 'delivered',
        count: await this.orderRepository.count({ where: { status: OrderStatus.DELIVERED } }),
      },
      {
        status: 'cancelled',
        count: await this.orderRepository.count({ where: { status: OrderStatus.CANCELLED } }),
      },
    ];

    // Peak hours
    const peakHours = [];
    for (let hour = 0; hour < 24; hour++) {
      // Would query orders by hour
      peakHours.push({
        hour,
        orderCount: Math.floor(Math.random() * 100), // Placeholder
      });
    }

    return {
      totalOrders,
      totalRevenue,
      totalCustomers,
      totalRestaurants,
      totalDrivers,
      activeOrders,
      completedOrders,
      cancelledOrders,
      averageOrderValue,
      averageDeliveryTime,
      topRestaurants,
      topDrivers,
      revenueByDay,
      ordersByStatus,
      peakHours,
    };
  }

  async getOrdersWithFilters(filters: {
    status?: OrderStatus;
    restaurantId?: number;
    customerId?: number;
    startDate?: Date;
    endDate?: Date;
    minAmount?: number;
    maxAmount?: number;
  }): Promise<Order[]> {
    const query = this.orderRepository.createQueryBuilder('order');

    if (filters.status) {
      query.andWhere('order.status = :status', { status: filters.status });
    }

    if (filters.restaurantId) {
      query.andWhere('order.restaurantId = :restaurantId', {
        restaurantId: filters.restaurantId,
      });
    }

    if (filters.customerId) {
      query.andWhere('order.customerId = :customerId', {
        customerId: filters.customerId,
      });
    }

    if (filters.startDate) {
      query.andWhere('order.createdAt >= :startDate', {
        startDate: filters.startDate,
      });
    }

    if (filters.endDate) {
      query.andWhere('order.createdAt <= :endDate', { endDate: filters.endDate });
    }

    if (filters.minAmount) {
      query.andWhere('order.totalPrice >= :minAmount', {
        minAmount: filters.minAmount,
      });
    }

    if (filters.maxAmount) {
      query.andWhere('order.totalPrice <= :maxAmount', {
        maxAmount: filters.maxAmount,
      });
    }

    return await query.orderBy('order.createdAt', 'DESC').limit(100).getMany();
  }

  async getRestaurantPerformance(restaurantId: number, startDate: Date, endDate: Date) {
    const orders = await this.orderRepository.find({
      where: {
        restaurantId,
        createdAt: Between(startDate, endDate),
      },
    });

    let totalRevenue = 0;
    const totalOrders = orders.length;
    let completedOrders = 0;
    let cancelledOrders = 0;

    for (const order of orders) {
      totalRevenue += Number.parseFloat(order.totalPrice.toString());
      if (order.status === OrderStatus.DELIVERED) {
        completedOrders++;
      }
      if (order.status === OrderStatus.CANCELLED) {
        cancelledOrders++;
      }
    }

    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const completionRate = totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0;
    const cancellationRate = totalOrders > 0 ? (cancelledOrders / totalOrders) * 100 : 0;

    return {
      restaurantId,
      totalOrders,
      totalRevenue,
      completedOrders,
      cancelledOrders,
      averageOrderValue,
      completionRate,
      cancellationRate,
    };
  }
}
