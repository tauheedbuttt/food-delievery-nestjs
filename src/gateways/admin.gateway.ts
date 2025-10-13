import { WebSocketGateway, WebSocketServer } from "@nestjs/websockets"
import type { Server } from "socket.io"

@WebSocketGateway({ namespace: "/admin", cors: true })
export class AdminGateway {
  @WebSocketServer()
  server: Server

  // Broadcast real-time stats to admin dashboard
  broadcastStats(stats: any) {
    this.server.emit("stats-update", stats)
  }

  // Broadcast new order notification
  broadcastNewOrder(order: any) {
    this.server.emit("new-order", order)
  }

  // Broadcast order status change
  broadcastOrderStatusChange(orderId: number, status: string) {
    this.server.emit("order-status-change", { orderId, status })
  }

  handleSubscribeToRestaurant(restaurantId: number) {
    // Would join room for specific restaurant
    console.log(`[ADMIN] Subscribed to restaurant ${restaurantId}`)
  }
}
