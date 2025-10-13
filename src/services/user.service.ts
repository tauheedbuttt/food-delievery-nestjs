import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { type User, UserRole } from '../entities/user.entity';

@Injectable()
export class UserService {
  constructor(private userRepository: Repository<User>) {}

  async findAll(): Promise<User[]> {
    return this.userRepository.find();
  }

  async findOne(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new Error(`User with ID ${id} not found`);
    }
    return user;
  }

  async create(userData: Partial<User>): Promise<User> {
    if (!userData.name || userData.name.trim() === '') {
      throw new Error('User name is required');
    }
    if (!userData.email || userData.email.trim() === '') {
      throw new Error('User email is required');
    }
    if (!userData.email.includes('@')) {
      throw new Error('Invalid email format');
    }

    const existingUser = await this.userRepository.findOne({
      where: { email: userData.email },
    });
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const user = this.userRepository.create(userData);
    return this.userRepository.save(user);
  }

  async update(id: number, userData: Partial<User>): Promise<User> {
    if (userData.name && userData.name.trim() === '') {
      throw new Error('User name cannot be empty');
    }
    if (userData.email && userData.email.trim() === '') {
      throw new Error('User email cannot be empty');
    }
    if (userData.email && !userData.email.includes('@')) {
      throw new Error('Invalid email format');
    }

    const user = await this.findOne(id);
    Object.assign(user, userData);
    return this.userRepository.save(user);
  }

  async remove(id: number): Promise<void> {
    const user = await this.findOne(id);
    await this.userRepository.remove(user);
  }

  async findByRole(role: UserRole): Promise<User[]> {
    return this.userRepository.find({ where: { role } });
  }

  async findAvailableDrivers(): Promise<User[]> {
    const drivers = await this.userRepository.find({ where: { role: UserRole.DRIVER } });
    return drivers;
  }
}
