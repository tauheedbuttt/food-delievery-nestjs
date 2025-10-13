import { Injectable } from '@nestjs/common';
import type { RedisService } from './redis.service';

@Injectable()
export class CacheService {
  constructor(private redisService: RedisService) {}

  async cacheRestaurant(restaurantId: number, data: any): Promise<void> {
    const key = `restaurant:${restaurantId}`;
    await this.redisService.set(key, JSON.stringify(data), 3600); // 1 hour TTL
    console.log(`[Cache] Cached restaurant ${restaurantId}`);
  }

  async getCachedRestaurant(restaurantId: number): Promise<any | null> {
    const key = `restaurant:${restaurantId}`;
    const cached = await this.redisService.get(key);
    if (cached) {
      console.log(`[Cache] Cache hit for restaurant ${restaurantId}`);
      return JSON.parse(cached);
    }
    console.log(`[Cache] Cache miss for restaurant ${restaurantId}`);
    return null;
  }

  async invalidateRestaurant(restaurantId: number): Promise<void> {
    const key = `restaurant:${restaurantId}`;
    await this.redisService.del(key);
    console.log(`[Cache] Invalidated restaurant ${restaurantId}`);
  }

  async cacheMenuItem(menuItemId: number, data: any): Promise<void> {
    const key = `menu_item:${menuItemId}`;
    await this.redisService.set(key, JSON.stringify(data), 3600);
    console.log(`[Cache] Cached menu item ${menuItemId}`);
  }

  async getCachedMenuItem(menuItemId: number): Promise<any | null> {
    const key = `menu_item:${menuItemId}`;
    const cached = await this.redisService.get(key);
    if (cached) {
      console.log(`[Cache] Cache hit for menu item ${menuItemId}`);
      return JSON.parse(cached);
    }
    console.log(`[Cache] Cache miss for menu item ${menuItemId}`);
    return null;
  }

  async invalidateMenuItem(menuItemId: number): Promise<void> {
    const key = `menu_item:${menuItemId}`;
    await this.redisService.del(key);
    console.log(`[Cache] Invalidated menu item ${menuItemId}`);
  }

  async cacheOrder(orderId: number, data: any): Promise<void> {
    const key = `order:${orderId}`;
    await this.redisService.set(key, JSON.stringify(data), 1800); // 30 min TTL
    console.log(`[Cache] Cached order ${orderId}`);
  }

  async getCachedOrder(orderId: number): Promise<any | null> {
    const key = `order:${orderId}`;
    const cached = await this.redisService.get(key);
    if (cached) {
      console.log(`[Cache] Cache hit for order ${orderId}`);
      return JSON.parse(cached);
    }
    console.log(`[Cache] Cache miss for order ${orderId}`);
    return null;
  }

  async invalidateOrder(orderId: number): Promise<void> {
    const key = `order:${orderId}`;
    await this.redisService.del(key);
    console.log(`[Cache] Invalidated order ${orderId}`);
  }

  // Driver location tracking
  async updateDriverLocation(driverId: number, latitude: number, longitude: number): Promise<void> {
    await this.redisService.geoAdd('drivers:locations', longitude, latitude, `driver:${driverId}`);
    await this.redisService.hSet(`driver:${driverId}:info`, 'latitude', latitude.toString());
    await this.redisService.hSet(`driver:${driverId}:info`, 'longitude', longitude.toString());
    await this.redisService.hSet(`driver:${driverId}:info`, 'lastUpdate', new Date().toISOString());
  }

  async getNearbyDrivers(latitude: number, longitude: number, radiusKm = 10): Promise<string[]> {
    return this.redisService.geoRadius('drivers:locations', longitude, latitude, radiusKm, 'km');
  }

  async getDriverLocation(
    driverId: number,
  ): Promise<{ latitude: number; longitude: number } | null> {
    const info = await this.redisService.hGetAll(`driver:${driverId}:info`);
    if (info.latitude && info.longitude) {
      return {
        latitude: Number.parseFloat(info.latitude),
        longitude: Number.parseFloat(info.longitude),
      };
    }
    return null;
  }

  // Session management
  async setUserSession(userId: number, sessionData: any, ttl = 86400): Promise<void> {
    const key = `session:user:${userId}`;
    await this.redisService.set(key, JSON.stringify(sessionData), ttl);
  }

  async getUserSession(userId: number): Promise<any | null> {
    const key = `session:user:${userId}`;
    const session = await this.redisService.get(key);
    return session ? JSON.parse(session) : null;
  }

  async deleteUserSession(userId: number): Promise<void> {
    const key = `session:user:${userId}`;
    await this.redisService.del(key);
  }

  // Rate limiting
  async checkRateLimit(
    identifier: string,
    maxRequests: number,
    windowSeconds: number,
  ): Promise<boolean> {
    const key = `rate_limit:${identifier}`;
    const current = await this.redisService.incr(key);

    if (current === 1) {
      await this.redisService.expire(key, windowSeconds);
    }

    return current <= maxRequests;
  }

  // Leaderboard (top restaurants, drivers, etc.)
  async updateRestaurantScore(restaurantId: number, score: number): Promise<void> {
    await this.redisService.zAdd('leaderboard:restaurants', score, `restaurant:${restaurantId}`);
  }

  async getTopRestaurants(limit = 10): Promise<string[]> {
    return this.redisService.zRevRange('leaderboard:restaurants', 0, limit - 1);
  }
}
