import { Injectable } from "@nestjs/common"
import type { Repository } from "typeorm"
import type { Inventory } from "../entities/inventory.entity"

@Injectable()
export class InventoryService {
  constructor(private inventoryRepository: Repository<Inventory>) {}

  async checkInventory(restaurantId: number): Promise<Inventory[]> {
    return await this.inventoryRepository.find({
      where: { restaurantId },
    })
  }

  async updateInventory(id: number, quantity: number): Promise<Inventory> {
    const inventory = await this.inventoryRepository.findOne({
      where: { id },
    })

    if (!inventory) {
      throw new Error("Inventory item not found")
    }

    inventory.quantity = quantity

    if (quantity <= inventory.reorderLevel) {
      inventory.isAvailable = false
      // Would trigger reorder notification here
      console.log(`[INVENTORY] Item ${inventory.ingredientName} needs reorder`)
    }

    return await this.inventoryRepository.save(inventory)
  }

  async getLowStockItems(restaurantId: number): Promise<Inventory[]> {
    const items = await this.inventoryRepository.find({
      where: { restaurantId },
    })

    return items.filter((item) => item.quantity <= item.reorderLevel)
  }
}
