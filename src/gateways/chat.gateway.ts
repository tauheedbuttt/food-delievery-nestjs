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
  namespace: "/chat",
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server

  private userSockets: Map<number, string> = new Map()
  private orderRooms: Map<number, Set<number>> = new Map()

  handleConnection(client: Socket) {
    console.log(`[Chat] Client connected: ${client.id}`)
  }

  handleDisconnect(client: Socket) {
    console.log(`[Chat] Client disconnected: ${client.id}`)

    for (const [userId, socketId] of this.userSockets.entries()) {
      if (socketId === client.id) {
        this.userSockets.delete(userId)
        break
      }
    }
  }

  @SubscribeMessage("user:register")
  handleUserRegister(data: { userId: number }, client: Socket) {
    this.userSockets.set(data.userId, client.id)
    console.log(`[Chat] User ${data.userId} registered`)
    return { success: true }
  }

  @SubscribeMessage("chat:join-order")
  handleJoinOrderChat(data: { orderId: number; userId: number }, client: Socket) {
    client.join(`order:${data.orderId}`)

    if (!this.orderRooms.has(data.orderId)) {
      this.orderRooms.set(data.orderId, new Set())
    }
    this.orderRooms.get(data.orderId)?.add(data.userId)

    console.log(`[Chat] User ${data.userId} joined order ${data.orderId} chat`)
    return { success: true }
  }

  @SubscribeMessage("chat:leave-order")
  handleLeaveOrderChat(data: { orderId: number; userId: number }, client: Socket) {
    client.leave(`order:${data.orderId}`)

    if (this.orderRooms.has(data.orderId)) {
      this.orderRooms.get(data.orderId)?.delete(data.userId)
    }

    return { success: true }
  }

  @SubscribeMessage("chat:send-message")
  handleSendMessage(data: { orderId: number; senderId: number; message: string }, client: Socket) {
    // Broadcast to all users in the order chat room
    this.server.to(`order:${data.orderId}`).emit("chat:new-message", {
      orderId: data.orderId,
      senderId: data.senderId,
      message: data.message,
      timestamp: new Date(),
    })

    return { success: true }
  }

  @SubscribeMessage("chat:typing")
  handleTyping(data: { orderId: number; userId: number; isTyping: boolean }, client: Socket) {
    client.to(`order:${data.orderId}`).emit("chat:user-typing", {
      orderId: data.orderId,
      userId: data.userId,
      isTyping: data.isTyping,
    })

    return { success: true }
  }

  // Server-side method to send system messages
  sendSystemMessage(orderId: number, message: string) {
    this.server.to(`order:${orderId}`).emit("chat:system-message", {
      orderId,
      message,
      timestamp: new Date(),
    })
  }
}
