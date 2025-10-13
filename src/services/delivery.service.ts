import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { type Delivery, DeliveryStatus } from '../entities/delivery.entity';
import { type User, UserRole } from '../entities/user.entity';

@Injectable()
export class DeliveryService {
  private deliveryRepository: Repository<Delivery>;
  private userRepository: Repository<User>;

  constructor(deliveryRepository: Repository<Delivery>, userRepository: Repository<User>) {
    this.deliveryRepository = deliveryRepository;
    this.userRepository = userRepository;
  }

  async findAll(): Promise<Delivery[]> {
    return this.deliveryRepository.find({
      relations: ['driver', 'order'],
    });
  }

  async findOne(id: number): Promise<Delivery> {
    const delivery = await this.deliveryRepository.findOne({
      where: { id },
      relations: ['driver', 'order'],
    });
    if (!delivery) {
      throw new Error(`Delivery with ID ${id} not found`);
    }
    return delivery;
  }

  async findByDriver(driverId: number): Promise<Delivery[]> {
    return this.deliveryRepository.find({
      where: { driverId },
      relations: ['driver', 'order'],
    });
  }

  async create(deliveryData: Partial<Delivery>): Promise<Delivery> {
    if (!deliveryData.orderId) {
      throw new Error('Order ID is required');
    }
    if (!deliveryData.driverId) {
      throw new Error('Driver ID is required');
    }

    const driver = await this.userRepository.findOne({
      where: { id: deliveryData.driverId },
    });
    if (!driver) {
      throw new Error(`Driver with ID ${deliveryData.driverId} not found`);
    }
    if (driver.role !== UserRole.DRIVER) {
      throw new Error('User must be a driver');
    }

    const delivery = this.deliveryRepository.create({
      ...deliveryData,
      status: DeliveryStatus.ASSIGNED,
    });
    return this.deliveryRepository.save(delivery);
  }

  async updateDeliveryStatus(deliveryId: number, newStatus: DeliveryStatus): Promise<Delivery> {
    const delivery = await this.findOne(deliveryId);

    if (delivery.status === DeliveryStatus.DELIVERED) {
      throw new Error('Cannot update status of a completed delivery');
    }

    if (delivery.status === DeliveryStatus.FAILED) {
      throw new Error('Cannot update status of a failed delivery');
    }

    if (newStatus === DeliveryStatus.PICKED_UP) {
      if (delivery.status !== DeliveryStatus.ASSIGNED) {
        throw new Error('Can only pick up assigned deliveries');
      }
      delivery.pickupTime = new Date();
    }

    if (newStatus === DeliveryStatus.IN_TRANSIT) {
      if (delivery.status !== DeliveryStatus.PICKED_UP) {
        throw new Error('Delivery must be picked up before being in transit');
      }
    }

    if (newStatus === DeliveryStatus.DELIVERED) {
      if (delivery.status !== DeliveryStatus.IN_TRANSIT) {
        throw new Error('Delivery must be in transit before being delivered');
      }
      delivery.deliveryTime = new Date();

      // Calculate delivery duration
      if (delivery.pickupTime) {
        const durationMinutes = Math.floor(
          (delivery.deliveryTime.getTime() - delivery.pickupTime.getTime()) / 60000,
        );
        console.log(
          `[NOTIFICATION] Delivery #${deliveryId} completed in ${durationMinutes} minutes`,
        );
      }
    }

    if (newStatus === DeliveryStatus.FAILED) {
      console.log(`[NOTIFICATION] Delivery #${deliveryId} has failed`);
    }

    delivery.status = newStatus;
    const updatedDelivery = await this.deliveryRepository.save(delivery);

    console.log(`[NOTIFICATION] Delivery #${deliveryId} status updated to ${newStatus}`);

    return updatedDelivery;
  }

  async update(id: number, deliveryData: Partial<Delivery>): Promise<Delivery> {
    const delivery = await this.findOne(id);
    Object.assign(delivery, deliveryData);
    return this.deliveryRepository.save(delivery);
  }

  async remove(id: number): Promise<void> {
    const delivery = await this.findOne(id);
    await this.deliveryRepository.remove(delivery);
  }

  async calculateDeliveryFee(distance: number): Promise<number> {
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
    return deliveryFee;
  }

  async findAvailableDriverForOrder(orderId: number): Promise<User | null> {
    // Get all drivers
    const allDrivers = await this.userRepository.find({
      where: { role: UserRole.DRIVER },
    });

    if (allDrivers.length === 0) {
      return null;
    }

    // Get all active deliveries
    const activeDeliveries = await this.deliveryRepository.find({
      where: [
        { status: DeliveryStatus.ASSIGNED },
        { status: DeliveryStatus.PICKED_UP },
        { status: DeliveryStatus.IN_TRANSIT },
      ],
      relations: ['driver'],
    });

    // Find drivers with no active deliveries
    const busyDriverIds = activeDeliveries.map((d) => d.driverId);
    const availableDrivers = allDrivers.filter((driver) => !busyDriverIds.includes(driver.id));

    if (availableDrivers.length === 0) {
      // If all drivers are busy, find the one with the least deliveries
      const driverDeliveryCounts = new Map<number, number>();
      for (const driver of allDrivers) {
        driverDeliveryCounts.set(driver.id, 0);
      }
      for (const delivery of activeDeliveries) {
        const count = driverDeliveryCounts.get(delivery.driverId) || 0;
        driverDeliveryCounts.set(delivery.driverId, count + 1);
      }

      let minCount = Number.POSITIVE_INFINITY;
      let selectedDriver: User | null = null;
      for (const driver of allDrivers) {
        const count = driverDeliveryCounts.get(driver.id) || 0;
        if (count < minCount) {
          minCount = count;
          selectedDriver = driver;
        }
      }
      return selectedDriver;
    }

    // Return random available driver
    return availableDrivers[Math.floor(Math.random() * availableDrivers.length)];
  }
}
