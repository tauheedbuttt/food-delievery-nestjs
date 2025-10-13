import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  type OnGatewayConnection,
  type OnGatewayDisconnect,
} from "@nestjs/websockets"
import type { Server, Socket } from "socket.io"
import { Injectable } from "@nestjs/common"

@Injectable()
@WebSocketGateway({
  cors: {
    origin: "*",
  },
})
export class TrackingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server

  private activeDrivers: Map<number, string> = new Map()
  private activeOrders: Map<number, Set<string>> = new Map()

  handleConnection(client: Socket) {
    console.log(`[WebSocket] Client connected: ${client.id}`)
  }

  handleDisconnect(client: Socket) {
    console.log(`[WebSocket] Client disconnected: ${client.id}`)

    // Clean up driver tracking
    for (const [driverId, socketId] of this.activeDrivers.entries()) {
      if (socketId === client.id) {
        this.activeDrivers.delete(driverId)
        break
      }
    }

    // Clean up order tracking
    for (const [orderId, clients] of this.activeOrders.entries()) {
      clients.delete(client.id)
      if (clients.size === 0) {
        this.activeOrders.delete(orderId)
      }
    }
  }

  @SubscribeMessage("driver:register")
  handleDriverRegister(client: Socket, data: { driverId: number }) {
    this.activeDrivers.set(data.driverId, client.id)
    console.log(`[WebSocket] Driver ${data.driverId} registered`)
    return { success: true, message: "Driver registered for tracking" }
  }

  @SubscribeMessage("driver:location")
  handleDriverLocation(
    client: Socket,
    data: { driverId: number; latitude: number; longitude: number; orderId?: number },
  ) {
    // Broadcast location to all clients tracking this order
    if (data.orderId && this.activeOrders.has(data.orderId)) {
      const clients = this.activeOrders.get(data.orderId)
      clients?.forEach((socketId) => {
        this.server.to(socketId).emit("order:driver-location", {
          orderId: data.orderId,
          driverId: data.driverId,
          latitude: data.latitude,
          longitude: data.longitude,
          timestamp: new Date(),
        })
      })
    }

    // Also broadcast to admin dashboard
    this.server.emit("admin:driver-location", {
      driverId: data.driverId,
      latitude: data.latitude,
      longitude: data.longitude,
      timestamp: new Date(),
    })

    return { success: true }
  }

  @SubscribeMessage("order:track")
  handleOrderTrack(client: Socket, data: { orderId: number }) {
    if (!this.activeOrders.has(data.orderId)) {
      this.activeOrders.set(data.orderId, new Set())
    }
    this.activeOrders.get(data.orderId)?.add(client.id)
    console.log(`[WebSocket] Client tracking order ${data.orderId}`)
    return { success: true, message: `Tracking order ${data.orderId}` }
  }

  @SubscribeMessage("order:untrack")
  handleOrderUntrack(client: Socket, data: { orderId: number }) {
    if (this.activeOrders.has(data.orderId)) {
      this.activeOrders.get(data.orderId)?.delete(client.id)
    }
    return { success: true }
  }

  // Server-side methods to emit events
  emitOrderStatusUpdate(orderId: number, status: string, data: any) {
    if (this.activeOrders.has(orderId)) {
      const clients = this.activeOrders.get(orderId)
      clients?.forEach((socketId) => {
        this.server.to(socketId).emit("order:status-update", {
          orderId,
          status,
          ...data,
          timestamp: new Date(),
        })
      })
    }
  }

  emitNotification(userId: number, notification: any) {
    // In a real app, you'd track user socket connections
    this.server.emit(`user:${userId}:notification`, notification)
  }

  emitDriverAssigned(orderId: number, driverData: any) {
    if (this.activeOrders.has(orderId)) {
      const clients = this.activeOrders.get(orderId)
      clients?.forEach((socketId) => {
        this.server.to(socketId).emit("order:driver-assigned", {
          orderId,
          driver: driverData,
          timestamp: new Date(),
        })
      })
    }
  }
}
