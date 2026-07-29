# Wowkart - Fashion & Streetwear E-Commerce Platform

**Wowkart** is a full-stack, responsive E-Commerce platform designed for online fashion, apparel, and streetwear shopping. Built with React 18, Material UI (MUI v6), Tailwind CSS, Express, and dynamic media handling, Wowkart features role-based access control (RBAC), real-time stock management, and interactive checkout.

---

## 🛍️ Featured Product Catalog

Wowkart comes pre-loaded with curated streetwear and fashion apparel:

| Product Name | Category | Gender | Price | Available Sizes | Colors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Men's Urban Oversized Graphic Tee** | T-Shirts | Men | ₹999 | S, M, L, XL, XXL | Jet Black, Off White, Charcoal Grey |
| **Women's High-Rise Distressed Denim Jeans** | Jeans | Women | ₹1,899 | XS, S, M, L, XL | Light Blue, Vintage Indigo, Jet Black |
| **Unisex Premium Fleece Zip Hoodie** | Hoodies | Unisex | ₹2,199 | S, M, L, XL | Maroon, Navy Blue, Heather Grey |
| **Men's Casual Checked Flannel Shirt** | Shirts | Men | ₹1,499 | M, L, XL, XXL | Red & Black, Forest Green, Mustard Yellow |
| **Women's Elegance Floral Midi Dress** | Dresses | Women | ₹2,499 | XS, S, M, L | Floral Pink, Emerald Green, Sky Blue |

---

## 🔐 Role-Based Access Control (RBAC)

Wowkart provides 4 distinct user personas with tiered access levels:

1. **Super Admin** (`kingadmin` / `king123`)
   - **Access Level**: Full System Control (100%)
   - **Permissions**: View full analytics, manage products & stock, process orders, update shipping statuses, write support notes, switch system roles.
2. **Inventory Admin** (`inventoryuser` / `inventory123`)
   - **Access Level**: Products & Stock Control
   - **Permissions**: Add/edit products, trigger Multer media uploads, adjust stock quantities, update prices/categories.
3. **Support Executive** (`supportuser` / `support123`)
   - **Access Level**: Orders & Customer Queries
   - **Permissions**: View all orders, update shipping statuses (Processing, Shipped, Delivered, Cancelled), add internal support notes.
4. **Customer** (`custmeruser` / `customer123`)
   - **Access Level**: Shopping & User Profile
   - **Permissions**: Browse catalog, filter/sort items, add to cart & wishlist, place orders with OTP verification, view order history.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Material UI v6, Tailwind CSS, Lucide React Icons
- **Backend**: Express.js, Node.js, Multer (Dynamic Media Uploads)
- **Database**: Local Memory Store with MongoDB connection support
- **Styling**: Tailwind CSS & MUI ThemeProvider with Light/Dark Mode toggle

---

## 🚀 Key Features

- **Interactive Catalog**: Filter by category (T-Shirts, Jeans, Hoodies, Shirts, Dresses, Footwear), gender target, price range, and search query.
- **Cart & Wishlist**: Slide-out cart drawer with quantity adjustments, promo codes, and persistent state.
- **Checkout Engine**: Mobile & pincode validation, mock OTP verification, and instant order creation.
- **Admin Dashboard**: Live revenue metrics, low-stock alerts, order pipeline management, and product creation with Multer file upload support.
