import { Controller, Get, Post, Put, Delete, Body, Param } from "@nestjs/common"
import type { UserService } from "../services/user.service"
import type { User } from "../entities/user.entity"

@Controller("users")
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  async findAll(): Promise<User[]> {
    return this.userService.findAll()
  }

  @Get(":id")
  async findOne(@Param('id') id: string): Promise<User> {
    return this.userService.findOne(Number.parseInt(id))
  }

  @Post()
  async create(@Body() userData: Partial<User>): Promise<User> {
    return this.userService.create(userData);
  }

  @Put(":id")
  async update(@Param('id') id: string, @Body() userData: Partial<User>): Promise<User> {
    return this.userService.update(Number.parseInt(id), userData)
  }

  @Delete(":id")
  async remove(@Param('id') id: string): Promise<void> {
    return this.userService.remove(Number.parseInt(id))
  }
}
