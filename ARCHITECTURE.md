# Wowkart Architecture Documentation

This document outlines the architectural design, component hierarchy, data flow, API specifications, and database schema for the **Wowkart** E-Commerce platform.

---

## 🏗️ High-Level System Architecture

```
                                +-----------------------------------+
                                |            Client Browser         |
                                |   (React 18 + MUI v6 + Tailwind)  |
                                +-----------------+-----------------+
                                                  |
                                                  | REST API Requests
                                                  v
                                +-----------------+-----------------+
                                |        Express HTTP Server        |
                                |           (server.ts)             |
                                +--------+----------------+---------+
                                         |                |
                       +-----------------+                +-----------------+
                       |                                                    |
                       v                                                    v
         +-------------+-------------+                        +-------------+-------------+
         |    Multer File Storage    |                        |   MongoDB / Local Engine  |
         |        (/uploads)         |                        |        (backend/db.js)   |
         +---------------------------+                        +---------------------------+
```

---

## 📐 Frontend Component Architecture (`/src`)

- **`App.tsx`**: Central application state orchestrator managing user session, cart, wishlist, theme mode, active views, and notification toasts.
- **`components/Navbar.tsx`**: Top navigation header with brand logo, quick search, dark mode toggle, role switcher, cart badge, and profile menu.
- **`components/ProductCard.tsx`**: Interactive card with quick add-to-cart, wishlist toggle, stock status indicator, and quick-view drawer trigger.
- **`components/ProductDetailModal.tsx`**: Modal presenting image gallery, detailed product specs, size & color selectors, and stock availability.
- **`components/CartDrawer.tsx`**: Slide-out drawer displaying item list, subtotal, shipping calculation, and button to proceed to checkout.
- **`components/RoleLoginModal.tsx`**: Modal for fast role switching (Super Admin, Inventory Admin, Support Exec, Customer) or OTP-based mobile login.
- **`pages/Shop.tsx`**: Main product showcase with responsive filter sidebar, sorting dropdown, search bar, and skeleton loading states.
- **`pages/CheckoutPage.tsx`**: Multi-step checkout form collecting delivery details, address, payment methods, and placing new orders.
- **`pages/CustomerProfile.tsx`**: User profile view featuring active order history timeline and status updates.
- **`pages/AdminDashboard.tsx`**: Management hub with metric cards, product CRUD operations, order pipeline manager, and RBAC matrix.

---

## 📡 Backend API Endpoints (`server.ts` & `/backend/routes`)

### 1. Products API
- `GET /api/products`: Retrieve catalog with optional query filters (`category`, `gender`, `search`, `maxPrice`, `sort`).
- `POST /api/products`: Create a new product. Supports `multipart/form-data` image upload via Multer.
- `PUT /api/products/:id`: Update existing product details, price, category, sizes, or stock level.
- `DELETE /api/products/:id`: Remove a product from the catalog.

### 2. Orders API
- `GET /api/orders`: Fetch all customer orders.
- `POST /api/orders`: Submit a new order. Automatically decrements product stock in memory/DB.
- `PATCH /api/orders/:id/status`: Update order status (`Processing`, `Shipped`, `Delivered`, `Cancelled`) and add support notes.

### 3. Analytics API
- `GET /api/stats`: Return key performance indicators (Total Revenue, Total Orders, Active Product Count, Low Stock Item Count).

---

## 🗄️ Database & Storage Layer (`/backend/db.js`)

- **Product Schema**: `_id`, `name`, `description`, `price`, `category`, `gender`, `sizes`, `colors`, `stock`, `imageUrl`, `images`, `isFeatured`, `createdAt`.
- **Order Schema**: `_id`, `orderId`, `customerName`, `customerEmail`, `customerMobile`, `shippingAddress`, `items`, `totalAmount`, `paymentMethod`, `paymentStatus`, `orderStatus`, `supportNotes`, `createdAt`.
- **User Schema**: `_id`, `username`, `email`, `mobile`, `role`, `roleTitle`, `accessLevel`.
- **Multer Upload Engine**: Saves uploaded images to the `/uploads` directory and serves them statically via `/uploads/<filename>`.
