import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import type { Order } from '../entities/order.entity';
import type { Promotion } from '../entities/promotion.entity';
import type { LoyaltyPoints } from '../entities/loyalty-points.entity';
import type { SurgePricing } from '../entities/surge-pricing.entity';
import type { Geofence } from '../entities/geofence.entity';

export interface PaymentBreakdown {
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  surgeFee: number;
  tax: number;
  tip: number;
  promotionDiscount: number;
  loyaltyDiscount: number;
  platformFee: number;
  restaurantCommission: number;
  driverEarnings: number;
  total: number;
  breakdown: {
    itemsTotal: number;
    baseDeliveryFee: number;
    distanceFee: number;
    timeFee: number;
    weatherFee: number;
    peakHourFee: number;
    smallOrderFee: number;
    serviceFeePercentage: number;
    taxRate: number;
    tipAmount: number;
    promotionCode: string;
    loyaltyPointsUsed: number;
  };
}

@Injectable()
export class PaymentCalculatorService {
  private orderRepository: Repository<Order>;
  private promotionRepository: Repository<Promotion>;
  private loyaltyPointsRepository: Repository<LoyaltyPoints>;
  private surgePricingRepository: Repository<SurgePricing>;
  private geofenceRepository: Repository<Geofence>;

  constructor(
    orderRepository: Repository<Order>,
    promotionRepository: Repository<Promotion>,
    loyaltyPointsRepository: Repository<LoyaltyPoints>,
    surgePricingRepository: Repository<SurgePricing>,
    geofenceRepository: Repository<Geofence>,
  ) {
    this.orderRepository = orderRepository;
    this.promotionRepository = promotionRepository;
    this.loyaltyPointsRepository = loyaltyPointsRepository;
    this.surgePricingRepository = surgePricingRepository;
    this.geofenceRepository = geofenceRepository;
  }

  async calculateCompletePayment(
    orderId: number,
    customerLocation: { lat: number; lng: number },
    restaurantLocation: { lat: number; lng: number },
    promotionCode?: string,
    loyaltyPointsToUse?: number,
    tipPercentage?: number,
    weatherCondition?: string,
  ): Promise<PaymentBreakdown> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['customer', 'restaurant'],
    });

    if (!order) {
      throw new Error('Order not found');
    }

    // Calculate items total
    let itemsTotal = 0;
    for (const item of order.items) {
      itemsTotal += item.price * item.quantity;
    }

    // Calculate distance (simplified Haversine formula)
    const distance = this.calculateDistance(
      customerLocation.lat,
      customerLocation.lng,
      restaurantLocation.lat,
      restaurantLocation.lng,
    );

    // Base delivery fee calculation
    let baseDeliveryFee = 2.99;
    if (distance < 2) {
      baseDeliveryFee = 2.99;
    } else if (distance < 5) {
      baseDeliveryFee = 4.99;
    } else if (distance < 10) {
      baseDeliveryFee = 6.99;
    } else {
      baseDeliveryFee = 9.99;
    }

    // Distance-based additional fee
    let distanceFee = 0;
    if (distance > 5) {
      distanceFee = (distance - 5) * 0.5;
    }

    // Time-based fee (peak hours)
    const currentHour = new Date().getHours();
    let timeFee = 0;
    if ((currentHour >= 11 && currentHour <= 14) || (currentHour >= 18 && currentHour <= 21)) {
      timeFee = 1.5;
    }

    // Weather-based fee
    let weatherFee = 0;
    if (weatherCondition === 'rain') {
      weatherFee = 2.0;
    } else if (weatherCondition === 'snow') {
      weatherFee = 3.5;
    } else if (weatherCondition === 'storm') {
      weatherFee = 5.0;
    }

    // Peak hour multiplier
    let peakHourFee = 0;
    const dayOfWeek = new Date().getDay();
    if ((dayOfWeek === 5 || dayOfWeek === 6) && currentHour >= 19 && currentHour <= 22) {
      peakHourFee = itemsTotal * 0.15;
    }

    // Small order fee
    let smallOrderFee = 0;
    if (itemsTotal < 15) {
      smallOrderFee = 2.0;
    }

    // Check for surge pricing
    let surgeFee = 0;
    const surgePricing = await this.surgePricingRepository.findOne({
      where: { isActive: true },
    });
    if (surgePricing && this.isPointInPolygon(customerLocation, surgePricing.zonePolygon)) {
      const surgeMultiplier = surgePricing.multiplier - 1;
      surgeFee = (baseDeliveryFee + distanceFee + timeFee) * surgeMultiplier;
    }

    // Total delivery fee
    const deliveryFee =
      baseDeliveryFee + distanceFee + timeFee + weatherFee + peakHourFee + smallOrderFee + surgeFee;

    // Service fee (percentage of subtotal)
    const serviceFeePercentage = 0.12; // 12%
    const serviceFee = itemsTotal * serviceFeePercentage;

    // Calculate subtotal before discounts
    const subtotal = itemsTotal + deliveryFee + serviceFee;

    // Apply promotion discount
    let promotionDiscount = 0;
    let promotionCodeUsed = '';
    if (promotionCode) {
      const promotion = await this.promotionRepository.findOne({
        where: { code: promotionCode, isActive: true },
      });
      if (promotion) {
        if (promotion.discountType === 'percentage') {
          promotionDiscount = subtotal * (promotion.discountValue / 100);
          if (promotion.maxDiscount && promotionDiscount > promotion.maxDiscount) {
            promotionDiscount = promotion.maxDiscount;
          }
        } else if (promotion.discountType === 'fixed') {
          promotionDiscount = promotion.discountValue;
        } else if (promotion.discountType === 'free_delivery') {
          promotionDiscount = deliveryFee;
        }
        promotionCodeUsed = promotionCode;
      }
    }

    // Apply loyalty points discount
    let loyaltyDiscount = 0;
    let loyaltyPointsUsed = 0;
    if (loyaltyPointsToUse && loyaltyPointsToUse > 0) {
      const loyaltyPoints = await this.loyaltyPointsRepository.findOne({
        where: { userId: order.customerId },
      });
      if (loyaltyPoints && loyaltyPoints.points >= loyaltyPointsToUse) {
        loyaltyPointsUsed = loyaltyPointsToUse;
        loyaltyDiscount = loyaltyPointsToUse * 0.01; // 1 point = $0.01
      }
    }

    // Calculate tax (varies by location, using 8.5% as example)
    const taxRate = 0.085;
    const taxableAmount = subtotal - promotionDiscount - loyaltyDiscount;
    const tax = taxableAmount * taxRate;

    // Calculate tip
    let tip = 0;
    if (tipPercentage) {
      tip = itemsTotal * (tipPercentage / 100);
    }

    // Calculate total
    const total = subtotal - promotionDiscount - loyaltyDiscount + tax + tip;

    // Calculate platform fee (what the platform keeps)
    const platformFeePercentage = 0.03; // 3% of total
    const platformFee = total * platformFeePercentage;

    // Calculate restaurant commission (what restaurant pays to platform)
    const restaurantCommissionPercentage = 0.25; // 25% of items total
    const restaurantCommission = itemsTotal * restaurantCommissionPercentage;

    // Calculate driver earnings
    const baseDriverEarnings = deliveryFee * 0.75; // Driver gets 75% of delivery fee
    const tipForDriver = tip; // Driver gets 100% of tip
    const distanceBonus = distance > 5 ? (distance - 5) * 0.3 : 0;
    const peakBonus = timeFee > 0 ? 2.0 : 0;
    const driverEarnings = baseDriverEarnings + tipForDriver + distanceBonus + peakBonus;

    return {
      subtotal,
      deliveryFee,
      serviceFee,
      surgeFee,
      tax,
      tip,
      promotionDiscount,
      loyaltyDiscount,
      platformFee,
      restaurantCommission,
      driverEarnings,
      total,
      breakdown: {
        itemsTotal,
        baseDeliveryFee,
        distanceFee,
        timeFee,
        weatherFee,
        peakHourFee,
        smallOrderFee,
        serviceFeePercentage,
        taxRate,
        tipAmount: tip,
        promotionCode: promotionCodeUsed,
        loyaltyPointsUsed,
      },
    };
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radius of the Earth in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) *
        Math.cos(this.deg2rad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return distance;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  private isPointInPolygon(
    point: { lat: number; lng: number },
    polygon: Array<{ lat: number; lng: number }>,
  ): boolean {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i].lat;
      const yi = polygon[i].lng;
      const xj = polygon[j].lat;
      const yj = polygon[j].lng;
      const intersect =
        yi > point.lng !== yj > point.lng &&
        point.lat < ((xj - xi) * (point.lng - yi)) / (yj - yi) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }
}
