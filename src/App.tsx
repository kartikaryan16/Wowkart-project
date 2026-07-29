import React, { useState, useEffect } from 'react';
import { ThemeProvider, CssBaseline, Box, Snackbar, Alert } from '@mui/material';
import { getAppTheme } from './theme';
import { Product, Order, User, CartItem, FilterState } from './types';
import { Navbar } from './components/Navbar';
import { Shop } from './pages/Shop';
import { AdminDashboard } from './pages/AdminDashboard';
import { CheckoutPage } from './pages/CheckoutPage';
import { CustomerProfile } from './pages/CustomerProfile';
import { RoleLoginModal } from './components/RoleLoginModal';
import { CartDrawer } from './components/CartDrawer';
import { ProductDetailModal } from './components/ProductDetailModal';

// Default initial user state
const DEFAULT_CUSTOMER_USER: User = {
  _id: 'u_4',
  username: 'custmeruser',
  email: 'customer@example.com',
  mobile: '+91 98765 00000',
  role: 'customer',
  roleTitle: 'Customer',
  accessLevel: 'Shopping & User Profile'
};

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [currentUser, setCurrentUser] = useState<User>(DEFAULT_CUSTOMER_USER);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  // App Data
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  // User Cart & Wishlist
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);

  // Modals & Navigation Views
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [activeView, setActiveView] = useState<'shop' | 'admin' | 'orders' | 'checkout'>('shop');
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'info' | 'warning' }>({
    open: false,
    message: '',
    severity: 'success'
  });

  // Filter State
  const [filter, setFilter] = useState<FilterState>({
    category: 'All',
    gender: 'All',
    search: '',
    minPrice: 0,
    maxPrice: 5000,
    sortBy: 'featured'
  });

  // Initial Load & Refresh
  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, [filter]);

  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const params = new URLSearchParams();
      if (filter.category !== 'All') params.append('category', filter.category);
      if (filter.gender !== 'All') params.append('gender', filter.gender);
      if (filter.search) params.append('search', filter.search);
      if (filter.maxPrice < 5000) params.append('maxPrice', filter.maxPrice.toString());
      if (filter.sortBy) params.append('sort', filter.sortBy);

      const res = await fetch(`/api/products?${params.toString()}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setProducts(data);
      }
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      if (Array.isArray(data)) {
        setOrders(data);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
    }
  };

  const handleFilterChange = (newFilter: Partial<FilterState>) => {
    setFilter(prev => ({ ...prev, ...newFilter }));
  };

  const handleResetFilter = () => {
    setFilter({
      category: 'All',
      gender: 'All',
      search: '',
      minPrice: 0,
      maxPrice: 5000,
      sortBy: 'featured'
    });
  };

  // Cart operations
  const handleAddToCart = (product: Product, selectedSize: string, selectedColor: string) => {
    setCart(prev => {
      const existingIdx = prev.findIndex(
        i => i.product._id === product._id && i.selectedSize === selectedSize && i.selectedColor === selectedColor
      );
      if (existingIdx > -1) {
        const copy = [...prev];
        copy[existingIdx].quantity += 1;
        return copy;
      }
      return [...prev, { product, quantity: 1, selectedSize, selectedColor }];
    });
    setSnackbar({
      open: true,
      message: `Added ${product.name} (${selectedSize}) to Cart!`,
      severity: 'success'
    });
  };

  const handleUpdateCartQuantity = (index: number, delta: number) => {
    setCart(prev => {
      const copy = [...prev];
      copy[index].quantity += delta;
      if (copy[index].quantity <= 0) {
        copy.splice(index, 1);
      }
      return copy;
    });
  };

  const handleRemoveCartItem = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlist(prev => {
      const exists = prev.includes(productId);
      if (exists) {
        setSnackbar({ open: true, message: 'Item removed from Wishlist', severity: 'info' });
        return prev.filter(id => id !== productId);
      } else {
        setSnackbar({ open: true, message: 'Item saved to Wishlist!', severity: 'success' });
        return [...prev, productId];
      }
    });
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <ThemeProvider theme={getAppTheme(darkMode ? 'dark' : 'light')}>
      <CssBaseline />
      <Box className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        
        {/* Navigation Bar */}
        <Navbar
          currentUser={currentUser}
          onOpenRoleModal={() => setRoleModalOpen(true)}
          cartCount={totalCartCount}
          wishlistCount={wishlist.length}
          onOpenCart={() => setCartDrawerOpen(true)}
          filter={filter}
          onFilterChange={handleFilterChange}
          activeView={activeView}
          onViewChange={setActiveView}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
        />

        {/* Main Application Body View */}
        <Box className="flex-1">
          {activeView === 'shop' && (
            <Shop
              products={products}
              loading={loadingProducts}
              filter={filter}
              onFilterChange={handleFilterChange}
              onResetFilter={handleResetFilter}
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              wishlist={wishlist}
              onQuickView={(p) => setQuickViewProduct(p)}
            />
          )}

          {activeView === 'admin' && (
            <AdminDashboard
              currentUser={currentUser}
              products={products}
              orders={orders}
              onRefreshData={() => { fetchProducts(); fetchOrders(); }}
              onOpenRoleModal={() => setRoleModalOpen(true)}
            />
          )}

          {activeView === 'checkout' && (
            <CheckoutPage
              cartItems={cart}
              currentUser={currentUser}
              onClearCart={() => setCart([])}
              onOrderSuccess={(newOrder) => {
                fetchOrders();
                fetchProducts();
              }}
              onBackToShop={() => setActiveView('shop')}
            />
          )}

          {activeView === 'orders' && (
            <CustomerProfile
              currentUser={currentUser}
              orders={orders}
              onOpenRoleModal={() => setRoleModalOpen(true)}
              onBackToShop={() => setActiveView('shop')}
            />
          )}
        </Box>

        {/* Role Login Modal */}
        <RoleLoginModal
          open={roleModalOpen}
          onClose={() => setRoleModalOpen(false)}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            setSnackbar({
              open: true,
              message: `Switched account to: ${user.username} (${user.roleTitle})`,
              severity: 'success'
            });
            if (user.role !== 'customer') {
              setActiveView('admin');
            }
          }}
          currentUser={currentUser}
        />

        {/* Slide-out Cart Drawer */}
        <CartDrawer
          open={cartDrawerOpen}
          onClose={() => setCartDrawerOpen(false)}
          cartItems={cart}
          onUpdateQuantity={handleUpdateCartQuantity}
          onRemoveItem={handleRemoveCartItem}
          onProceedToCheckout={() => setActiveView('checkout')}
        />

        {/* Product Quick View Detail Modal */}
        <ProductDetailModal
          product={quickViewProduct}
          open={Boolean(quickViewProduct)}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          isWishlisted={quickViewProduct ? wishlist.includes(quickViewProduct._id) : false}
        />

        {/* Notification Toast */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert severity={snackbar.severity} className="font-bold shadow-lg rounded-xl">
            {snackbar.message}
          </Alert>
        </Snackbar>

      </Box>
    </ThemeProvider>
  );
}
