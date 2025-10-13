import { DataSource } from "typeorm"
import { User, UserRole } from "../src/entities/user.entity"
import { Restaurant } from "../src/entities/restaurant.entity"
import { MenuItem } from "../src/entities/menu-item.entity"

const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST || "localhost",
  port: Number.parseInt(process.env.DB_PORT) || 5432,
  username: process.env.DB_USERNAME || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "food_delivery",
  entities: [User, Restaurant, MenuItem],
  synchronize: true,
})

async function seedData() {
  await AppDataSource.initialize()

  const userRepository = AppDataSource.getRepository(User)
  const restaurantRepository = AppDataSource.getRepository(Restaurant)
  const menuItemRepository = AppDataSource.getRepository(MenuItem)

  // Create users
  const customer1 = userRepository.create({
    name: "John Doe",
    email: "john@example.com",
    role: UserRole.CUSTOMER,
  })

  const customer2 = userRepository.create({
    name: "Jane Smith",
    email: "jane@example.com",
    role: UserRole.CUSTOMER,
  })

  const driver1 = userRepository.create({
    name: "Mike Driver",
    email: "mike@example.com",
    role: UserRole.DRIVER,
  })

  const driver2 = userRepository.create({
    name: "Sarah Driver",
    email: "sarah@example.com",
    role: UserRole.DRIVER,
  })

  const admin = userRepository.create({
    name: "Admin User",
    email: "admin@example.com",
    role: UserRole.ADMIN,
  })

  await userRepository.save([customer1, customer2, driver1, driver2, admin])
  console.log("Users seeded")

  // Create restaurants
  const restaurant1 = restaurantRepository.create({
    name: "Pizza Palace",
    address: "123 Main St",
    rating: 4.5,
  })

  const restaurant2 = restaurantRepository.create({
    name: "Burger House",
    address: "456 Oak Ave",
    rating: 4.2,
  })

  const restaurant3 = restaurantRepository.create({
    name: "Sushi World",
    address: "789 Pine Rd",
    rating: 4.8,
  })

  await restaurantRepository.save([restaurant1, restaurant2, restaurant3])
  console.log("Restaurants seeded")

  // Create menu items for Pizza Palace
  const pizzaItems = [
    menuItemRepository.create({
      name: "Margherita Pizza",
      price: 12.99,
      description: "Classic tomato and mozzarella",
      restaurantId: restaurant1.id,
    }),
    menuItemRepository.create({
      name: "Pepperoni Pizza",
      price: 14.99,
      description: "Loaded with pepperoni",
      restaurantId: restaurant1.id,
    }),
    menuItemRepository.create({
      name: "Veggie Pizza",
      price: 13.99,
      description: "Fresh vegetables",
      restaurantId: restaurant1.id,
    }),
  ]

  // Create menu items for Burger House
  const burgerItems = [
    menuItemRepository.create({
      name: "Classic Burger",
      price: 9.99,
      description: "Beef patty with lettuce and tomato",
      restaurantId: restaurant2.id,
    }),
    menuItemRepository.create({
      name: "Cheese Burger",
      price: 10.99,
      description: "With cheddar cheese",
      restaurantId: restaurant2.id,
    }),
    menuItemRepository.create({
      name: "Fries",
      price: 3.99,
      description: "Crispy french fries",
      restaurantId: restaurant2.id,
    }),
  ]

  // Create menu items for Sushi World
  const sushiItems = [
    menuItemRepository.create({
      name: "California Roll",
      price: 8.99,
      description: "Crab, avocado, cucumber",
      restaurantId: restaurant3.id,
    }),
    menuItemRepository.create({
      name: "Salmon Nigiri",
      price: 12.99,
      description: "Fresh salmon",
      restaurantId: restaurant3.id,
    }),
    menuItemRepository.create({
      name: "Tuna Roll",
      price: 10.99,
      description: "Fresh tuna",
      restaurantId: restaurant3.id,
    }),
  ]

  await menuItemRepository.save([...pizzaItems, ...burgerItems, ...sushiItems])
  console.log("Menu items seeded")

  console.log("Database seeded successfully!")
  await AppDataSource.destroy()
}

seedData().catch((error) => {
  console.error("Error seeding database:", error)
  process.exit(1)
})
