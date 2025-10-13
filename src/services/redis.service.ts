import { Injectable, type OnModuleInit, type OnModuleDestroy } from "@nestjs/common"
import { createClient, type RedisClientType } from "redis"

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client: RedisClientType
  private publisher: RedisClientType
  private subscriber: RedisClientType

  async onModuleInit() {
    const redisUrl = process.env.REDIS_URL || "redis://localhost:6379"

    this.client = createClient({ url: redisUrl })
    this.publisher = createClient({ url: redisUrl })
    this.subscriber = createClient({ url: redisUrl })

    await this.client.connect()
    await this.publisher.connect()
    await this.subscriber.connect()

    console.log("[Redis] Connected successfully")
  }

  async onModuleDestroy() {
    await this.client.quit()
    await this.publisher.quit()
    await this.subscriber.quit()
  }

  // Cache operations
  async get(key: string): Promise<string | null> {
    return this.client.get(key)
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    if (ttl) {
      await this.client.setEx(key, ttl, value)
    } else {
      await this.client.set(key, value)
    }
  }

  async del(key: string): Promise<void> {
    await this.client.del(key)
  }

  async exists(key: string): Promise<boolean> {
    const result = await this.client.exists(key)
    return result === 1
  }

  // Hash operations
  async hSet(key: string, field: string, value: string): Promise<void> {
    await this.client.hSet(key, field, value)
  }

  async hGet(key: string, field: string): Promise<string | undefined> {
    return this.client.hGet(key, field)
  }

  async hGetAll(key: string): Promise<Record<string, string>> {
    return this.client.hGetAll(key)
  }

  async hDel(key: string, field: string): Promise<void> {
    await this.client.hDel(key, field)
  }

  // List operations
  async lPush(key: string, value: string): Promise<void> {
    await this.client.lPush(key, value)
  }

  async rPush(key: string, value: string): Promise<void> {
    await this.client.rPush(key, value)
  }

  async lRange(key: string, start: number, stop: number): Promise<string[]> {
    return this.client.lRange(key, start, stop)
  }

  // Sorted set operations (for leaderboards, etc.)
  async zAdd(key: string, score: number, member: string): Promise<void> {
    await this.client.zAdd(key, { score, value: member })
  }

  async zRange(key: string, start: number, stop: number): Promise<string[]> {
    return this.client.zRange(key, start, stop)
  }

  async zRevRange(key: string, start: number, stop: number): Promise<string[]> {
    return this.client.zRange(key, start, stop, { REV: true })
  }

  // Pub/Sub operations
  async publish(channel: string, message: string): Promise<void> {
    await this.publisher.publish(channel, message)
  }

  async subscribe(channel: string, callback: (message: string) => void): Promise<void> {
    await this.subscriber.subscribe(channel, callback)
  }

  // Geospatial operations (for driver location tracking)
  async geoAdd(key: string, longitude: number, latitude: number, member: string): Promise<void> {
    await this.client.geoAdd(key, { longitude, latitude, member })
  }

  async geoRadius(
    key: string,
    longitude: number,
    latitude: number,
    radius: number,
    unit: "m" | "km" | "ft" | "mi" = "km",
  ): Promise<string[]> {
    const results = await this.client.geoRadius(key, { longitude, latitude }, radius, unit)
    return results.map((r) => r.member)
  }

  async geoDist(
    key: string,
    member1: string,
    member2: string,
    unit: "m" | "km" | "ft" | "mi" = "km",
  ): Promise<number | null> {
    return this.client.geoDist(key, member1, member2, unit)
  }

  // Increment/Decrement
  async incr(key: string): Promise<number> {
    return this.client.incr(key)
  }

  async decr(key: string): Promise<number> {
    return this.client.decr(key)
  }

  async incrBy(key: string, increment: number): Promise<number> {
    return this.client.incrBy(key, increment)
  }

  // Expire
  async expire(key: string, seconds: number): Promise<void> {
    await this.client.expire(key, seconds)
  }

  async ttl(key: string): Promise<number> {
    return this.client.ttl(key)
  }
}
