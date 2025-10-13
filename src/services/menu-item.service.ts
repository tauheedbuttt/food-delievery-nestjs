import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import type { MenuItem } from '../entities/menu-item.entity';

@Injectable()
export class MenuItemService {
  constructor(private menuItemRepository: Repository<MenuItem>) {}

  async findAll(): Promise<MenuItem[]> {
    return this.menuItemRepository.find({ relations: ['restaurant'] });
  }

  async findOne(id: number): Promise<MenuItem> {
    const menuItem = await this.menuItemRepository.findOne({
      where: { id },
      relations: ['restaurant'],
    });
    if (!menuItem) {
      throw new Error(`MenuItem with ID ${id} not found`);
    }
    return menuItem;
  }

  async findByRestaurant(restaurantId: number): Promise<MenuItem[]> {
    return this.menuItemRepository.find({
      where: { restaurantId },
      relations: ['restaurant'],
    });
  }

  async create(menuItemData: Partial<MenuItem>): Promise<MenuItem> {
    if (!menuItemData.name || menuItemData.name.trim() === '') {
      throw new Error('MenuItem name is required');
    }
    if (!menuItemData.price || menuItemData.price <= 0) {
      throw new Error('MenuItem price must be greater than 0');
    }
    if (!menuItemData.restaurantId) {
      throw new Error('Restaurant ID is required');
    }

    const menuItem = this.menuItemRepository.create(menuItemData);
    return this.menuItemRepository.save(menuItem);
  }

  async update(id: number, menuItemData: Partial<MenuItem>): Promise<MenuItem> {
    if (menuItemData.name && menuItemData.name.trim() === '') {
      throw new Error('MenuItem name cannot be empty');
    }
    if (menuItemData.price && menuItemData.price <= 0) {
      throw new Error('MenuItem price must be greater than 0');
    }

    const menuItem = await this.findOne(id);
    Object.assign(menuItem, menuItemData);
    return this.menuItemRepository.save(menuItem);
  }

  async remove(id: number): Promise<void> {
    const menuItem = await this.findOne(id);
    await this.menuItemRepository.remove(menuItem);
  }

  async validatePrice(price: number): Promise<boolean> {
    if (!price || price <= 0) {
      return false;
    }
    if (price > 10000) {
      return false;
    }
    return true;
  }
}
