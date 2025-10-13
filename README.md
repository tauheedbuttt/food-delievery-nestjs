# Food Delivery Management System - NestJS Backend

A comprehensive food delivery platform backend built with NestJS, TypeScript, and TypeORM with PostgreSQL.

## Features

- **User Management**: Support for customers, drivers, and admins
- **Restaurant Management**: CRUD operations for restaurants and menu items
- **Order Processing**: Complete order lifecycle from placement to delivery
- **Delivery Tracking**: Driver assignment and delivery status management
- **Dynamic Pricing**: Distance-based delivery fee calculation

## Entities

- **User**: Customers, drivers, and admins
- **Restaurant**: Restaurant information and ratings
- **MenuItem**: Menu items with prices and descriptions
- **Order**: Customer orders with items and status tracking
- **Delivery**: Delivery assignments and tracking

## Installation

\`\`\`bash
npm install
\`\`\`

## Database Setup

1. Create a PostgreSQL database named `food_delivery`
2. Update database credentials in `src/app.module.ts` or use environment variables:
   - `DB_HOST` (default: localhost)
   - `DB_PORT` (default: 5432)
   - `DB_USERNAME` (default: postgres)
   - `DB_PASSWORD` (default: postgres)
   - `DB_NAME` (default: food_delivery)

## Running the Application

\`\`\`bash

# Development mode

npm run start:dev

# Production mode

npm run build
npm run start:prod
\`\`\`

The API will be available at `http://localhost:3000`

## Seeding Data

To populate the database with sample data:

\`\`\`bash
npx ts-node scripts/seed-data.ts
\`\`\`

This will create:

- 2 customers, 2 drivers, and 1 admin
- 3 restaurants with menu items
- Sample menu items for each restaurant

## API Endpoints

### Users

- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID
- `POST /users` - Create new user
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user

### Restaurants

- `GET /restaurants` - Get all restaurants
- `GET /restaurants/:id` - Get restaurant by ID
- `POST /restaurants` - Create new restaurant
- `PUT /restaurants/:id` - Update restaurant
- `DELETE /restaurants/:id` - Delete restaurant

### Menu Items

- `GET /menu-items` - Get all menu items
- `GET /menu-items/:id` - Get menu item by ID
- `GET /menu-items/restaurant/:restaurantId` - Get menu items by restaurant
- `POST /menu-items` - Create new menu item
- `PUT /menu-items/:id` - Update menu item
- `DELETE /menu-items/:id` - Delete menu item

### Orders

- `GET /orders` - Get all orders
- `GET /orders/:id` - Get order by ID
- `POST /orders/place` - Place a new order
- `PATCH /orders/:id/status` - Update order status
- `PUT /orders/:id` - Update order
- `DELETE /orders/:id` - Delete order

### Deliveries

- `GET /deliveries` - Get all deliveries
- `GET /deliveries/:id` - Get delivery by ID
- `GET /deliveries/driver/:driverId` - Get deliveries by driver
- `POST /deliveries` - Create new delivery
- `PATCH /deliveries/:id/status` - Update delivery status
- `PUT /deliveries/:id` - Update delivery
- `DELETE /deliveries/:id` - Delete delivery

## Example: Placing an Order

\`\`\`bash
POST /orders/place
Content-Type: application/json

{
"customerId": 1,
"restaurantId": 1,
"items": [
{ "menuItemId": 1, "quantity": 2 },
{ "menuItemId": 2, "quantity": 1 }
],
"distance": 5.5
}
\`\`\`

## Technology Stack

- **NestJS**: Progressive Node.js framework
- **TypeScript**: Type-safe JavaScript
- **TypeORM**: Object-Relational Mapping
- **PostgreSQL**: Relational database
- **Dependency Injection**: Built-in NestJS DI container

## License

MIT
