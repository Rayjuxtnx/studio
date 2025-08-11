
# Shop Za Africa - Backend Architecture Guide

This document outlines the recommended backend structure, data models, and API endpoints required to power the Shop Za Africa frontend application.

## 1. Data Models (Database Schema)

Your database should include the following core tables. The relationships are key to the platform's functionality.

### `users` (or `profiles` linked to an auth table)
Stores public user profile information. If using a service like Supabase Auth, this table would link to the `auth.users` table via a foreign key.

-   `id` (UUID, Primary Key, Foreign Key to auth.users.id)
-   `name` (Text, Not Null)
-   `email` (Text, Unique, Not Null) - Often resides in the auth table.
-   `role` (Enum: 'buyer', 'seller', 'affiliate', 'shylock', 'admin', Not Null)
-   `status` (Enum: 'active', 'frozen', Not Null, Default: 'active')
-   `image` (Text) - URL to profile picture.
-   `profile_banner` (Text) - URL to profile banner image.
-   `bio` (Text)
-   `business_name` (Text)
-   `location` (Text)
-   `seller_category` (Text) - e.g., 'Product Vendor', 'Service Provider'
-   `wallet_balance` (Numeric, Default: 0)
-   `subscription_end_date` (Timestamp)
-   `created_at` (Timestamp, Default: now())

### `products`
Stores all product and service listings.

-   `id` (UUID, Primary Key)
-   `seller_id` (UUID, Foreign Key to `users.id`)
-   `name` (Text, Not Null)
-   `description` (Text, Not Null)
-   `price` (Numeric, Not Null)
-   `category` (Text, Not Null)
-   `image` (Text) - URL to product image.
-   `stock` (Integer, Default: 1)
-   `status` (Enum: 'Active', 'Pending', 'Rejected', Default: 'Pending')
-   `created_at` (Timestamp, Default: now())

### `orders`
Tracks all purchase transactions.

-   `id` (UUID, Primary Key)
-   `buyer_id` (UUID, Foreign Key to `users.id`)
-   `subtotal` (Numeric, Not Null)
-   `status` (Enum: 'Pending', 'Shipped', 'Completed', 'Cancelled', Not Null)
-   `payment_method` (Text, Not Null)
-   `created_at` (Timestamp, Default: now())

### `order_items`
A join table linking `orders` and `products`.

-   `id` (UUID, Primary Key)
-   `order_id` (UUID, Foreign Key to `orders.id`)
-   `product_id` (UUID, Foreign Key to `products.id`)
-   `quantity` (Integer, Not Null)
-   `price` (Numeric, Not Null) - Price at the time of purchase.

### `transactions`
Manages all wallet movements (VirtualPay).

-   `id` (UUID, Primary Key)
-   `user_id` (UUID, Foreign Key to `users.id`)
-   `type` (Enum: 'Top-up', 'Withdrawal', 'Purchase', 'Transfer')
-   `amount` (Numeric, Not Null)
-   `status` (Enum: 'Pending', 'Completed', 'Failed')
-   `created_at` (Timestamp, Default: now())

---

## 2. API Endpoints

A RESTful API is a good choice here. The following endpoints are essential.

### Authentication (`/api/auth`)
-   `POST /api/auth/signup`: Create a new user. Expects `email`, `password`, `name`, `role`.
-   `POST /api/auth/login`: Authenticate a user. Returns a JWT.
-   `GET /api/auth/me`: Get the profile of the currently logged-in user (requires JWT).
-   `POST /api/auth/logout`: Invalidate the user's session/token.

### Users (`/api/users`)
-   `GET /api/users/{userId}`: Fetch a user's public profile (for seller pages).
-   `PUT /api/users/me`: Update the authenticated user's profile (requires JWT).

### Products (`/api/products`)
-   `GET /api/products`: Get a list of all active products for the main feed.
-   `POST /api/products`: Create a new product listing (requires JWT, seller role).
-   `GET /api/products/{productId}`: Get details for a single product.
-   `PUT /api/products/{productId}`: Update a product (requires JWT, owner).
-   `DELETE /api/products/{productId}`: Delete a product (requires JWT, owner).

### Orders (`/api/orders`)
-   `GET /api/orders/me`: Get the order history for the authenticated user (requires JWT).
-   `POST /api/orders`: Create a new order from the user's cart (requires JWT).
-   `GET /api/orders/{orderId}`: Get details for a single order (requires JWT, owner or admin).

### Admin (`/api/admin`)
These routes should be protected and only accessible by users with the `admin` role.
-   `GET /api/admin/users`: Get a list of all users.
-   `PUT /api/admin/users/{userId}`: Update a user's status (e.g., freeze account).
-   `GET /api/admin/products/pending`: Get all products with 'Pending' status.
-   `PUT /api/admin/products/{productId}/status`: Update a product's status (e.g., approve/reject).
-   `GET /api/admin/orders`: Get all orders on the platform.

### Wallet / VirtualPay (`/api/wallet`)
-   `GET /api/wallet/transactions`: Get the transaction history for the authenticated user (requires JWT).
-   `POST /api/wallet/topup`: Initiate a top-up request (integrates with a payment provider).
-   `POST /api/wallet/withdraw`: Initiate a withdrawal request.

---

## 3. Core Business Logic

Your backend will need to handle several key processes:

-   **Order Processing:** When an order is created, your backend should validate the items, calculate the total, process the payment (deducting from the user's wallet or using a payment gateway), create the `order` and `order_items` records, and update product stock levels.
-   **Seller Subscription:** Implement logic to check `subscription_end_date` to determine if a seller can list new products. This will require a scheduled job or check at the time of listing.
-   **Admin Approval Workflows:** Admins need to be able to review and change the `status` of products from 'Pending' to 'Active' or 'Rejected'.
-   **Wallet Management:** Securely handle all wallet balance updates. All changes to `wallet_balance` should be part of a database transaction to ensure atomicity (e.g., deducting payment and creating an order should succeed or fail together).

This structure provides a robust foundation for the Shop Za Africa application.


