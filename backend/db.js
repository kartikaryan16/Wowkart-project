import mongoose from 'mongoose';

// Initial sample seed data from prompt requirement
export const INITIAL_PRODUCTS = [
  {
    _id: 'prod_1',
    name: "Men's Urban Oversized Graphic Tee",
    description: "100% heavy combed cotton streetwear t-shirt featuring high-density back print and a relaxed drop-shoulder fit.",
    price: 999,
    category: "T-Shirts",
    gender: "Men",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Jet Black", "Off White", "Charcoal Grey"],
    stock: 150,
    imageUrl: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80",
    images: ["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80"],
    isFeatured: true,
    createdAt: new Date().toISOString()
  },
  {
    _id: 'prod_2',
    name: "Women's High-Rise Distressed Denim Jeans",
    description: "Classic stretch denim jeans with stylish ankle distress cuts, designed for ultimate everyday comfort and style.",
    price: 1899,
    category: "Jeans",
    gender: "Women",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["Light Blue", "Vintage Indigo", "Jet Black"],
    stock: 80,
    imageUrl: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&auto=format&fit=crop&q=80",
    images: ["https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&auto=format&fit=crop&q=80"],
    isFeatured: true,
    createdAt: new Date().toISOString()
  },
  {
    _id: 'prod_3',
    name: "Unisex Premium Fleece Zip Hoodie",
    description: "Super soft thermal fleece-lined hoodie equipped with deep side pockets, durable metal zippers, and double-layered hood.",
    price: 2199,
    category: "Hoodies",
    gender: "Unisex",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Maroon", "Navy Blue", "Heather Grey"],
    stock: 60,
    imageUrl: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80",
    images: ["https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80"],
    isFeatured: true,
    createdAt: new Date().toISOString()
  },
  {
    _id: 'prod_4',
    name: "Men's Casual Checked Flannel Shirt",
    description: "Breathable cotton-blend winter flannel shirt, perfect for layering over basic tees or wearing solo.",
    price: 1499,
    category: "Shirts",
    gender: "Men",
    sizes: ["M", "L", "XL", "XXL"],
    colors: ["Red & Black", "Forest Green", "Mustard Yellow"],
    stock: 95,
    imageUrl: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80",
    images: ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80"],
    isFeatured: true,
    createdAt: new Date().toISOString()
  },
  {
    _id: 'prod_5',
    name: "Women's Elegance Floral Midi Dress",
    description: "Lightweight georgette midi dress featuring a romantic floral print, waist tie-up detail, and tiered flowy hemline.",
    price: 2499,
    category: "Dresses",
    gender: "Women",
    sizes: ["XS", "S", "M", "L"],
    colors: ["Floral Pink", "Emerald Green", "Sky Blue"],
    stock: 45,
    imageUrl: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&auto=format&fit=crop&q=80",
    images: ["https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&auto=format&fit=crop&q=80"],
    isFeatured: true,
    createdAt: new Date().toISOString()
  }
];

export const INITIAL_ORDERS = [
  {
    _id: 'ord_101',
    orderId: 'ORD-2026-8801',
    customerName: 'Rahul Sharma',
    customerEmail: 'rahul.s@example.com',
    customerMobile: '+91 98765 43210',
    items: [
      {
        productId: 'prod_1',
        name: "Men's Oversized Cotton T-Shirt",
        price: 899,
        quantity: 2,
        size: 'L',
        color: 'Olive Green',
        imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80'
      }
    ],
    totalAmount: 1798,
    shippingAddress: {
      street: '42 MG Road, Indiranagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      zipCode: '560038'
    },
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    orderStatus: 'Shipped',
    supportNotes: 'Customer requested evening delivery window.',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    _id: 'ord_102',
    orderId: 'ORD-2026-8802',
    customerName: 'Ananya Verma',
    customerEmail: 'ananya.v@example.com',
    customerMobile: '+91 91234 56789',
    items: [
      {
        productId: 'prod_2',
        name: "Women's High-Rise Slim Fit Jeans",
        price: 1799,
        quantity: 1,
        size: 'M',
        color: 'Dark Indigo',
        imageUrl: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&auto=format&fit=crop&q=80'
      }
    ],
    totalAmount: 1799,
    shippingAddress: {
      street: '108 Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      zipCode: '400050'
    },
    paymentMethod: 'Card',
    paymentStatus: 'Paid',
    orderStatus: 'Processing',
    supportNotes: 'Order verified by Support Team.',
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString()
  }
];

export const PRESET_USERS = [
  {
    _id: 'u_1',
    username: 'kingadmin',
    password: 'king123',
    role: 'super_admin',
    roleTitle: 'Super Admin',
    email: 'admin@ecommerce.com',
    accessLevel: 'Full System Control (100%)'
  },
  {
    _id: 'u_2',
    username: 'inventoryuser',
    password: 'inventory123',
    role: 'inventory_admin',
    roleTitle: 'Inventory Admin',
    email: 'inventory@ecommerce.com',
    accessLevel: 'Products & Stock Control'
  },
  {
    _id: 'u_3',
    username: 'supportuser',
    password: 'support123',
    role: 'support_exec',
    roleTitle: 'Support Executive',
    email: 'support@ecommerce.com',
    accessLevel: 'Orders & Customer Queries'
  },
  {
    _id: 'u_4',
    username: 'custmeruser',
    password: 'customer123',
    role: 'customer',
    roleTitle: 'Customer',
    email: 'customer@example.com',
    mobile: '+91 98765 00000',
    accessLevel: 'Shopping & User Profile'
  }
];

// In-Memory store fallback
export const memoryStore = {
  products: [...INITIAL_PRODUCTS],
  orders: [...INITIAL_ORDERS],
  users: [...PRESET_USERS],
  isMongoConnected: false
};

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (uri && uri.trim() !== '') {
    try {
      await mongoose.connect(uri);
      console.log('✅ Connected to MongoDB database successfully.');
      memoryStore.isMongoConnected = true;
    } catch (err) {
      console.warn('⚠️ MongoDB connection failed, using in-memory dataset:', err.message);
      memoryStore.isMongoConnected = false;
    }
  } else {
    console.log('ℹ️ No MONGO_URI specified in environment. Operating with robust local MongoDB-compatible storage engine.');
  }
}
