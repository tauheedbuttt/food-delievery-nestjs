import { Controller, Post, Body } from "@nestjs/common"
import type { PaymentCalculatorService } from "../services/payment-calculator.service"

@Controller("payments")
export class PaymentController {
  constructor(private readonly paymentCalculatorService: PaymentCalculatorService) {}

  @Post("calculate")
  async calculatePayment(@Body() body: {
    orderId: number;
    customerLocation: { lat: number; lng: number };
    restaurantLocation: { lat: number; lng: number };
    promotionCode?: string;
    loyaltyPointsToUse?: number;
    tipPercentage?: number;
    weatherCondition?: string;
  }) {
    const {
      orderId,
      customerLocation,
      restaurantLocation,
      promotionCode,
      loyaltyPointsToUse,
      tipPercentage,
      weatherCondition,
    } = body;
    return await this.paymentCalculatorService.calculateCompletePayment(
      orderId,
      customerLocation,
      restaurantLocation,
      promotionCode,
      loyaltyPointsToUse,
      tipPercentage,
      weatherCondition,
    );
  }
}
