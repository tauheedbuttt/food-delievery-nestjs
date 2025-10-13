import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import type { Restaurant } from '../entities/restaurant.entity';

@Injectable()
export class RestaurantService {
  constructor(private restaurantRepository: Repository<Restaurant>) {}

  async findAll(): Promise<Restaurant[]> {
    return this.restaurantRepository.find({ relations: ['menuItems'] });
  }

  async findOne(id: number): Promise<Restaurant> {
    const restaurant = await this.restaurantRepository.findOne({
      where: { id },
      relations: ['menuItems'],
    });
    if (!restaurant) {
      throw new Error(`Restaurant with ID ${id} not found`);
    }
    return restaurant;
  }

  async create(restaurantData: Partial<Restaurant>): Promise<Restaurant> {
    if (!restaurantData.name || restaurantData.name.trim() === '') {
      throw new Error('Restaurant name is required');
    }
    if (!restaurantData.address || restaurantData.address.trim() === '') {
      throw new Error('Restaurant address is required');
    }

    const restaurant = this.restaurantRepository.create(restaurantData);
    return this.restaurantRepository.save(restaurant);
  }

  async update(id: number, restaurantData: Partial<Restaurant>): Promise<Restaurant> {
    if (restaurantData.name && restaurantData.name.trim() === '') {
      throw new Error('Restaurant name cannot be empty');
    }
    if (restaurantData.address && restaurantData.address.trim() === '') {
      throw new Error('Restaurant address cannot be empty');
    }

    const restaurant = await this.findOne(id);
    Object.assign(restaurant, restaurantData);
    return this.restaurantRepository.save(restaurant);
  }

  async remove(id: number): Promise<void> {
    const restaurant = await this.findOne(id);
    await this.restaurantRepository.remove(restaurant);
  }

  async updateRating(id: number, newRating: number): Promise<Restaurant> {
    // Simple rating update logic
    if (newRating < 0 || newRating > 5) {
      throw new Error('Rating must be between 0 and 5');
    }

    const restaurant = await this.findOne(id);
    restaurant.rating = newRating;
    return this.restaurantRepository.save(restaurant);
  }
}
