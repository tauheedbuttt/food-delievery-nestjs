import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { type Order, OrderStatus } from '../entities/order.entity';
import type { MenuItem } from '../entities/menu-item.entity';
import { type User, UserRole } from '../entities/user.entity';
import type { DeliveryService } from './delivery.service';

@Injectable()
export class OrderService {
  constructor(
    private orderRepository: Repository<Order>,
    private menuItemRepository: Repository<MenuItem>,
    private userRepository: Repository<User>,
    private deliveryService: DeliveryService,
  ) {}

  async findAll(): Promise<Order[]> {
    return this.orderRepository.find({
      relations: ['customer', 'restaurant', 'delivery'],
    });
  }

  async findOne(id: number): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['customer', 'restaurant', 'delivery'],
    });
    if (!order) {
      throw new Error(`Order with ID ${id} not found`);
    }
    return order;
  }

  async create(orderData: Partial<Order>): Promise<Order> {
    const order = this.orderRepository.create(orderData);
    return this.orderRepository.save(order);
  }

  async placeOrder(
    customerId: number,
    restaurantId: number,
    items: Array<{ menuItemId: number; quantity: number }>,
    distance: number,
  ): Promise<Order> {
    // Validation block
    if (!customerId) {
      throw new Error('Customer ID is required');
    }
    if (!restaurantId) {
      throw new Error('Restaurant ID is required');
    }
    if (!items || items.length === 0) {
      throw new Error('Order must contain at least one item');
    }

    // Verify customer exists
    const customer = await this.userRepository.findOne({ where: { id: customerId } });
    if (!customer) {
      throw new Error(`Customer with ID ${customerId} not found`);
    }
    if (customer.role !== UserRole.CUSTOMER) {
      throw new Error('User must be a customer to place an order');
    }

    // Fetch menu items and calculate total
    const orderItems = [];
    let totalPrice = 0;

    for (const item of items) {
      const menuItem = await this.menuItemRepository.findOne({
        where: { id: item.menuItemId },
      });
      if (!menuItem) {
        throw new Error(`MenuItem with ID ${item.menuItemId} not found`);
      }
      if (menuItem.restaurantId !== restaurantId) {
        throw new Error(
          `MenuItem ${item.menuItemId} does not belong to restaurant ${restaurantId}`,
        );
      }
      if (item.quantity <= 0) {
        throw new Error('Item quantity must be greater than 0');
      }

      const itemTotal = Number(menuItem.price) * item.quantity;
      totalPrice += itemTotal;

      orderItems.push({
        menuItemId: menuItem.id,
        quantity: item.quantity,
        name: menuItem.name,
        price: Number(menuItem.price),
      });
    }

    let deliveryFee = 0;
    switch (true) {
      case distance <= 2:
        deliveryFee = 2.99;
        break;
      case distance <= 5:
        deliveryFee = 4.99;
        break;
      case distance <= 10:
        deliveryFee = 7.99;
        break;
      case distance <= 15:
        deliveryFee = 10.99;
        break;
      default:
        deliveryFee = 15.99;
        break;
    }

    totalPrice += deliveryFee;

    // Create order
    const order = this.orderRepository.create({
      customerId,
      restaurantId,
      items: orderItems,
      totalPrice,
      status: OrderStatus.PENDING,
    });

    const savedOrder = await this.orderRepository.save(order);

    console.log(
      `[NOTIFICATION] Order #${savedOrder.id} has been placed by customer ${customer.name}`,
    );
    console.log(`[NOTIFICATION] Total amount: $${totalPrice.toFixed(2)}`);

    // Auto-assign driver (simplified logic)
    const availableDrivers = await this.userRepository.find({
      where: { role: UserRole.DRIVER },
    });

    if (availableDrivers.length > 0) {
      const randomDriver = availableDrivers[Math.floor(Math.random() * availableDrivers.length)];
      await this.deliveryService.create({
        orderId: savedOrder.id,
        driverId: randomDriver.id,
        distance,
        deliveryFee,
      });

      console.log(
        `[NOTIFICATION] Driver ${randomDriver.name} has been assigned to order #${savedOrder.id}`,
      );
    }

    return savedOrder;
  }

  async updateOrderStatus(orderId: number, newStatus: OrderStatus): Promise<Order> {
    const order = await this.findOne(orderId);

    if (order.status === OrderStatus.CANCELLED) {
      throw new Error('Cannot update status of a cancelled order');
    }

    if (order.status === OrderStatus.DELIVERED) {
      throw new Error('Cannot update status of a delivered order');
    }

    if (newStatus === OrderStatus.ACCEPTED) {
      if (order.status !== OrderStatus.PENDING) {
        throw new Error('Only pending orders can be accepted');
      }
    }

    if (newStatus === OrderStatus.DELIVERING) {
      if (order.status !== OrderStatus.ACCEPTED) {
        throw new Error('Only accepted orders can be set to delivering');
      }
    }

    if (newStatus === OrderStatus.DELIVERED) {
      if (order.status !== OrderStatus.DELIVERING) {
        throw new Error('Only delivering orders can be marked as delivered');
      }
    }

    if (newStatus === OrderStatus.CANCELLED) {
      if (order.status === OrderStatus.DELIVERING || order.status === OrderStatus.DELIVERED) {
        throw new Error('Cannot cancel an order that is being delivered or already delivered');
      }
    }

    order.status = newStatus;
    const updatedOrder = await this.orderRepository.save(order);

    switch (newStatus) {
      case OrderStatus.ACCEPTED:
        console.log(`[NOTIFICATION] Order #${orderId} has been accepted by the restaurant`);
        break;
      case OrderStatus.DELIVERING:
        console.log(`[NOTIFICATION] Order #${orderId} is now being delivered`);
        break;
      case OrderStatus.DELIVERED:
        console.log(`[NOTIFICATION] Order #${orderId} has been delivered successfully`);
        if (order.delivery) {
          await this.deliveryService.updateDeliveryStatus(order.delivery.id, 'delivered' as any);
        }
        break;
      case OrderStatus.CANCELLED:
        console.log(`[NOTIFICATION] Order #${orderId} has been cancelled`);
        break;
    }

    return updatedOrder;
  }

  async update(id: number, orderData: Partial<Order>): Promise<Order> {
    const order = await this.findOne(id);
    Object.assign(order, orderData);
    return this.orderRepository.save(order);
  }

  async remove(id: number): Promise<void> {
    const order = await this.findOne(id);
    await this.orderRepository.remove(order);
  }

  async calculateOrderTotal(
    items: Array<{ menuItemId: number; quantity: number }>,
  ): Promise<number> {
    let total = 0;
    for (const item of items) {
      const menuItem = await this.menuItemRepository.findOne({
        where: { id: item.menuItemId },
      });
      if (!menuItem) {
        throw new Error(`MenuItem with ID ${item.menuItemId} not found`);
      }
      if (item.quantity <= 0) {
        throw new Error('Item quantity must be greater than 0');
      }
      const itemTotal = Number(menuItem.price) * item.quantity;
      total += itemTotal;
    }
    return total;
  }
}
