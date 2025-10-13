import { Module } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"
import { User } from "./entities/user.entity"
import { Restaurant } from "./entities/restaurant.entity"
import { MenuItem } from "./entities/menu-item.entity"
import { Order } from "./entities/order.entity"
import { Delivery } from "./entities/delivery.entity"
import { Review } from "./entities/review.entity"
import { Promotion } from "./entities/promotion.entity"
import { Payment } from "./entities/payment.entity"
import { Notification } from "./entities/notification.entity"
import { ChatMessage } from "./entities/chat-message.entity"
import { LoyaltyPoints } from "./entities/loyalty-points.entity"
import { Referral } from "./entities/referral.entity"
import { DriverLocation } from "./entities/driver-location.entity"
import { Analytics } from "./entities/analytics.entity"
import { KDSOrder } from "./entities/kds-order.entity"
import { Inventory } from "./entities/inventory.entity"
import { Dispute } from "./entities/dispute.entity"
import { FraudDetection } from "./entities/fraud-detection.entity"
import { Geofence } from "./entities/geofence.entity"
import { SurgePricing } from "./entities/surge-pricing.entity"
import { Webhook } from "./entities/webhook.entity"
import { ABTest } from "./entities/ab-test.entity"
import { UserController } from "./controllers/user.controller"
import { RestaurantController } from "./controllers/restaurant.controller"
import { MenuItemController } from "./controllers/menu-item.controller"
import { OrderController } from "./controllers/order.controller"
import { DeliveryController } from "./controllers/delivery.controller"
import { AdminController } from "./controllers/admin.controller"
import { KDSController } from "./controllers/kds.controller"
import { PaymentController } from "./controllers/payment.controller"
import { UserService } from "./services/user.service"
import { RestaurantService } from "./services/restaurant.service"
import { MenuItemService } from "./services/menu-item.service"
import { OrderService } from "./services/order.service"
import { DeliveryService } from "./services/delivery.service"
import { RedisService } from "./services/redis.service"
import { CacheService } from "./services/cache.service"
import { PaymentCalculatorService } from "./services/payment-calculator.service"
import { KDSService } from "./services/kds.service"
import { AdminAnalyticsService } from "./services/admin-analytics.service"
import { FraudDetectionService } from "./services/fraud-detection.service"
import { InventoryService } from "./services/inventory.service"
import { WebhookService } from "./services/webhook.service"
import { TrackingGateway } from "./gateways/tracking.gateway"
import { ChatGateway } from "./gateways/chat.gateway"
import { AdminGateway } from "./gateways/admin.gateway"

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: "postgres",
      host: process.env.DB_HOST || "localhost",
      port: Number.parseInt(process.env.DB_PORT) || 5432,
      username: process.env.DB_USERNAME || "postgres",
      password: process.env.DB_PASSWORD || "postgres",
      database: process.env.DB_NAME || "food_delivery",
      entities: [
        User,
        Restaurant,
        MenuItem,
        Order,
        Delivery,
        Review,
        Promotion,
        Payment,
        Notification,
        ChatMessage,
        LoyaltyPoints,
        Referral,
        DriverLocation,
        Analytics,
        KDSOrder,
        Inventory,
        Dispute,
        FraudDetection,
        Geofence,
        SurgePricing,
        Webhook,
        ABTest,
      ],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([
      User,
      Restaurant,
      MenuItem,
      Order,
      Delivery,
      Review,
      Promotion,
      Payment,
      Notification,
      ChatMessage,
      LoyaltyPoints,
      Referral,
      DriverLocation,
      Analytics,
      KDSOrder,
      Inventory,
      Dispute,
      FraudDetection,
      Geofence,
      SurgePricing,
      Webhook,
      ABTest,
    ]),
  ],
  controllers: [
    UserController,
    RestaurantController,
    MenuItemController,
    OrderController,
    DeliveryController,
    AdminController,
    KDSController,
    PaymentController,
  ],
  providers: [
    UserService,
    RestaurantService,
    MenuItemService,
    OrderService,
    DeliveryService,
    RedisService,
    CacheService,
    PaymentCalculatorService,
    KDSService,
    AdminAnalyticsService,
    FraudDetectionService,
    InventoryService,
    WebhookService,
    TrackingGateway,
    ChatGateway,
    AdminGateway,
  ],
})
export class AppModule {}
