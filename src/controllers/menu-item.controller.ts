import { Controller, Get, Post, Put, Delete, Body, Param } from "@nestjs/common"
import type { MenuItemService } from "../services/menu-item.service"
import type { MenuItem } from "../entities/menu-item.entity"

@Controller("menu-items")
export class MenuItemController {
  constructor(private readonly menuItemService: MenuItemService) {}

  @Get()
  async findAll(): Promise<MenuItem[]> {
    return this.menuItemService.findAll()
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<MenuItem> {
    return this.menuItemService.findOne(Number.parseInt(id));
  }

  @Get('restaurant/:restaurantId')
  async findByRestaurant(@Param('restaurantId') restaurantId: string): Promise<MenuItem[]> {
    return this.menuItemService.findByRestaurant(Number.parseInt(restaurantId));
  }

  @Post()
  async create(@Body() menuItemData: Partial<MenuItem>): Promise<MenuItem> {
    return this.menuItemService.create(menuItemData);
  }

  @Put(":id")
  async update(@Param('id') id: string, @Body() menuItemData: Partial<MenuItem>): Promise<MenuItem> {
    return this.menuItemService.update(Number.parseInt(id), menuItemData)
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    return this.menuItemService.remove(Number.parseInt(id));
  }
}
