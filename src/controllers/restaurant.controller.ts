import { Controller, Get, Post, Put, Delete, Body, Param } from "@nestjs/common"
import type { RestaurantService } from "../services/restaurant.service"
import type { Restaurant } from "../entities/restaurant.entity"

@Controller("restaurants")
export class RestaurantController {
  constructor(private readonly restaurantService: RestaurantService) {}

  @Get()
  async findAll(): Promise<Restaurant[]> {
    return this.restaurantService.findAll()
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Restaurant> {
    return this.restaurantService.findOne(Number.parseInt(id));
  }

  @Post()
  async create(@Body() restaurantData: Partial<Restaurant>): Promise<Restaurant> {
    return this.restaurantService.create(restaurantData);
  }

  @Put(":id")
  async update(@Param('id') id: string, @Body() restaurantData: Partial<Restaurant>): Promise<Restaurant> {
    return this.restaurantService.update(Number.parseInt(id), restaurantData)
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    return this.restaurantService.remove(Number.parseInt(id));
  }
}
