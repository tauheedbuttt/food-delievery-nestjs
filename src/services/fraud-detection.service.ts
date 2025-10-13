import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { type FraudDetection, FraudRiskLevel } from '../entities/fraud-detection.entity';
import type { User } from '../entities/user.entity';
import type { Order } from '../entities/order.entity';

@Injectable()
export class FraudDetectionService {
  constructor(
    private fraudDetectionRepository: Repository<FraudDetection>,
    private userRepository: Repository<User>,
    private orderRepository: Repository<Order>,
  ) {}

  async analyzeOrder(
    orderId: number,
    ipAddress: string,
    deviceFingerprint: string,
  ): Promise<FraudDetection> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['customer'],
    });

    if (!order) {
      throw new Error('Order not found');
    }

    let riskScore = 0;
    const indicators = {
      multipleFailedPayments: false,
      unusualOrderPattern: false,
      suspiciousLocation: false,
      velocityCheck: false,
      deviceFingerprint,
      ipAddress,
      accountAge: 0,
    };

    // Check for multiple failed payments
    // Would query payment history here
    const failedPayments = 0;
    if (failedPayments > 3) {
      riskScore += 25;
      indicators.multipleFailedPayments = true;
    }

    // Check for unusual order pattern
    const recentOrders = await this.orderRepository.count({
      where: { customerId: order.customerId },
    });
    if (recentOrders > 10) {
      // Check if orders are too frequent
      riskScore += 15;
      indicators.unusualOrderPattern = true;
    }

    // Check velocity (too many orders in short time)
    if (recentOrders > 5) {
      riskScore += 20;
      indicators.velocityCheck = true;
    }

    // Determine risk level
    let riskLevel: FraudRiskLevel;
    if (riskScore >= 70) {
      riskLevel = FraudRiskLevel.CRITICAL;
    } else if (riskScore >= 50) {
      riskLevel = FraudRiskLevel.HIGH;
    } else if (riskScore >= 30) {
      riskLevel = FraudRiskLevel.MEDIUM;
    } else {
      riskLevel = FraudRiskLevel.LOW;
    }

    const fraudDetection = this.fraudDetectionRepository.create({
      userId: order.customerId,
      orderId: order.id,
      riskLevel,
      riskScore,
      indicators,
      reason: `Risk score: ${riskScore}. Indicators: ${Object.keys(indicators)
        .filter((k) => indicators[k] === true)
        .join(', ')}`,
      isBlocked: riskLevel === FraudRiskLevel.CRITICAL,
    });

    return await this.fraudDetectionRepository.save(fraudDetection);
  }
}
