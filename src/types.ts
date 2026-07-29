export type UserRole = 'super_admin' | 'inventory_admin' | 'support_exec' | 'customer';

export interface User {
  _id: string;
  username: string;
  email: string;
  mobile?: string;
  role: UserRole;
  roleTitle: string;
  accessLevel: string;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  gender: 'Men' | 'Women' | 'Unisex';
  sizes: string[];
  colors: string[];
  stock: number;
  imageUrl: string;
  images?: string[];
  isFeatured?: boolean;
  createdAt?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export interface ShippingAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  imageUrl: string;
}

export interface Order {
  _id: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerMobile: string;
  items: OrderItem[];
  totalAmount: number;
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  paymentStatus: 'Pending' | 'Paid' | 'Failed';
  orderStatus: 'Placed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  supportNotes?: string;
  createdAt: string;
}

export interface FilterState {
  category: string;
  gender: string;
  search: string;
  minPrice: number;
  maxPrice: number;
  sortBy: 'featured' | 'price_asc' | 'price_desc' | 'newest';
}
