import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { type KDSOrder, KDSOrderStatus, KDSStation } from '../entities/kds-order.entity';
import type { Order } from '../entities/order.entity';

@Injectable()
export class KDSService {
  constructor(
    private kdsOrderRepository: Repository<KDSOrder>,
    private orderRepository: Repository<Order>,
  ) {}

  async sendOrderToKDS(orderId: number): Promise<KDSOrder[]> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['restaurant'],
    });

    if (!order) {
      throw new Error('Order not found');
    }

    const kdsOrders: KDSOrder[] = [];

    // Route items to different stations based on item type
    const stationItems: Map<KDSStation, any[]> = new Map();

    for (const item of order.items) {
      let station: KDSStation;

      if (
        item.name.toLowerCase().includes('burger') ||
        item.name.toLowerCase().includes('steak') ||
        item.name.toLowerCase().includes('chicken')
      ) {
        station = KDSStation.GRILL;
      } else if (
        item.name.toLowerCase().includes('fries') ||
        item.name.toLowerCase().includes('wings') ||
        item.name.toLowerCase().includes('nuggets')
      ) {
        station = KDSStation.FRY;
      } else if (
        item.name.toLowerCase().includes('salad') ||
        item.name.toLowerCase().includes('wrap') ||
        item.name.toLowerCase().includes('bowl')
      ) {
        station = KDSStation.SALAD;
      } else if (
        item.name.toLowerCase().includes('drink') ||
        item.name.toLowerCase().includes('shake') ||
        item.name.toLowerCase().includes('smoothie')
      ) {
        station = KDSStation.DRINKS;
      } else if (
        item.name.toLowerCase().includes('cake') ||
        item.name.toLowerCase().includes('ice cream') ||
        item.name.toLowerCase().includes('dessert')
      ) {
        station = KDSStation.DESSERT;
      } else {
        station = KDSStation.ASSEMBLY;
      }

      if (!stationItems.has(station)) {
        stationItems.set(station, []);
      }

      stationItems.get(station)!.push({
        name: item.name,
        quantity: item.quantity,
        modifications: [],
        specialInstructions: '',
      });
    }

    // Create KDS orders for each station
    for (const [station, items] of stationItems.entries()) {
      let preparationTime = 0;
      let priority = 0;

      if (station === KDSStation.GRILL) {
        preparationTime = 15;
        priority = 3;
      } else if (station === KDSStation.FRY) {
        preparationTime = 8;
        priority = 2;
      } else if (station === KDSStation.SALAD) {
        preparationTime = 5;
        priority = 1;
      } else if (station === KDSStation.DRINKS) {
        preparationTime = 3;
        priority = 1;
      } else if (station === KDSStation.DESSERT) {
        preparationTime = 5;
        priority = 1;
      } else {
        preparationTime = 10;
        priority = 2;
      }

      // Check if order is urgent (less than 30 minutes until promised delivery time)
      const isUrgent = false; // Would calculate based on promised delivery time

      const kdsOrder = this.kdsOrderRepository.create({
        orderId: order.id,
        restaurantId: order.restaurantId,
        station,
        items,
        preparationTime,
        priority,
        isUrgent,
        status: KDSOrderStatus.NEW,
      });

      const savedKdsOrder = await this.kdsOrderRepository.save(kdsOrder);
      kdsOrders.push(savedKdsOrder);
    }

    // Send notification to kitchen displays (would integrate with WebSocket here)
    console.log(`[KDS] Order ${orderId} sent to ${kdsOrders.length} stations`);

    return kdsOrders;
  }

  async updateKDSOrderStatus(kdsOrderId: number, status: KDSOrderStatus): Promise<KDSOrder> {
    const kdsOrder = await this.kdsOrderRepository.findOne({
      where: { id: kdsOrderId },
    });

    if (!kdsOrder) {
      throw new Error('KDS Order not found');
    }

    kdsOrder.status = status;

    if (status === KDSOrderStatus.PREPARING && !kdsOrder.startedAt) {
      kdsOrder.startedAt = new Date();
    }

    if (status === KDSOrderStatus.READY && !kdsOrder.completedAt) {
      kdsOrder.completedAt = new Date();
    }

    return await this.kdsOrderRepository.save(kdsOrder);
  }

  async getKDSOrdersByStation(restaurantId: number, station: KDSStation): Promise<KDSOrder[]> {
    return await this.kdsOrderRepository.find({
      where: {
        restaurantId,
        station,
        status: KDSOrderStatus.NEW,
      },
      order: {
        priority: 'DESC',
        createdAt: 'ASC',
      },
    });
  }

  async getKDSOrdersByRestaurant(restaurantId: number): Promise<KDSOrder[]> {
    return await this.kdsOrderRepository.find({
      where: { restaurantId },
      order: {
        createdAt: 'DESC',
      },
      take: 50,
    });
  }
}
