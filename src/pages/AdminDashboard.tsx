import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  Button,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Tooltip,
  CircularProgress,
  Divider,
  FormGroup,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import {
  TrendingUp,
  Package,
  ShoppingBag,
  AlertTriangle,
  Plus,
  Edit,
  Trash2,
  Upload,
  RefreshCw,
  Search,
  Shield,
  Headset,
  Boxes,
  CheckCircle,
  Truck,
  Clock,
  XCircle,
  Database
} from 'lucide-react';
import { Product, Order, User } from '../types';

interface AdminDashboardProps {
  currentUser: User;
  products: Product[];
  orders: Order[];
  onRefreshData: () => void;
  onOpenRoleModal: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  products,
  orders,
  onRefreshData,
  onOpenRoleModal
}) => {
  const [tabIndex, setTabIndex] = useState(0); // 0: Overview, 1: Products, 2: Orders, 3: Roles
  const [stats, setStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(false);

  // Product Add / Edit Dialog state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('899');
  const [prodCat, setProdCat] = useState('T-Shirts');
  const [prodGender, setProdGender] = useState<'Men' | 'Women' | 'Unisex'>('Men');
  const [prodStock, setProdStock] = useState('50');
  const [prodSizes, setProdSizes] = useState<string[]>(['S', 'M', 'L', 'XL']);
  const [prodColors, setProdColors] = useState<string>('Black, White');
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [prodImageUrl, setProdImageUrl] = useState('');
  const [submittingProduct, setSubmittingProduct] = useState(false);
  const [productFormError, setProductFormError] = useState('');

  // Order status update state
  const [selectedOrderForStatus, setSelectedOrderForStatus] = useState<Order | null>(null);
  const [newOrderStatus, setNewOrderStatus] = useState<string>('');
  const [newSupportNotes, setNewSupportNotes] = useState<string>('');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');

  // Quick Stock adjustment modal
  const [stockAdjustModal, setStockAdjustModal] = useState<Product | null>(null);
  const [newStockVal, setNewStockVal] = useState<number>(0);

  const isSuperAdmin = currentUser.role === 'super_admin';
  const isInventoryAdmin = currentUser.role === 'inventory_admin' || isSuperAdmin;
  const isSupportExec = currentUser.role === 'support_exec' || isSuperAdmin;

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProdName('');
    setProdDesc('');
    setProdPrice('899');
    setProdCat('T-Shirts');
    setProdGender('Men');
    setProdStock('50');
    setProdSizes(['S', 'M', 'L', 'XL']);
    setProdColors('Black, White');
    setSelectedImageFile(null);
    setProdImageUrl('');
    setProductFormError('');
    setProductModalOpen(true);
  };

  const handleOpenEditProduct = (p: Product) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdDesc(p.description);
    setProdPrice(p.price.toString());
    setProdCat(p.category);
    setProdGender(p.gender);
    setProdStock(p.stock.toString());
    setProdSizes(p.sizes || ['S', 'M', 'L']);
    setProdColors(p.colors ? p.colors.join(', ') : 'Black');
    setSelectedImageFile(null);
    setProdImageUrl(p.imageUrl);
    setProductFormError('');
    setProductModalOpen(true);
  };

  // Submit product creation / update with Multer dynamic media storage
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingProduct(true);
    setProductFormError('');

    try {
      const formData = new FormData();
      formData.append('name', prodName);
      formData.append('description', prodDesc);
      formData.append('price', prodPrice);
      formData.append('category', prodCat);
      formData.append('gender', prodGender);
      formData.append('stock', prodStock);
      formData.append('sizes', JSON.stringify(prodSizes));
      formData.append('colors', JSON.stringify(prodColors.split(',').map(s => s.trim())));

      if (selectedImageFile) {
        formData.append('image', selectedImageFile); // Multer handling
      } else if (prodImageUrl) {
        formData.append('imageUrl', prodImageUrl);
      }

      const url = editingProduct ? `/api/products/${editingProduct._id}` : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        body: formData
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to save product');
      }

      setProductModalOpen(false);
      onRefreshData();
      fetchStats();
    } catch (err: any) {
      setProductFormError(err.message || 'Error processing request');
    } finally {
      setSubmittingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        onRefreshData();
        fetchStats();
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const handleQuickStockUpdate = async (product: Product, delta: number) => {
    const updatedStock = Math.max(0, product.stock + delta);
    try {
      const res = await fetch(`/api/products/${product._id}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock: updatedStock })
      });
      if (res.ok) {
        onRefreshData();
        fetchStats();
      }
    } catch (err) {
      console.error('Stock update error:', err);
    }
  };

  const handleUpdateOrderStatus = async () => {
    if (!selectedOrderForStatus) return;
    try {
      const res = await fetch(`/api/orders/${selectedOrderForStatus._id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderStatus: newOrderStatus,
          supportNotes: newSupportNotes
        })
      });
      if (res.ok) {
        setSelectedOrderForStatus(null);
        onRefreshData();
        fetchStats();
      }
    } catch (err) {
      console.error('Failed to update order status:', err);
    }
  };

  // Filtered orders list
  const filteredOrders = orders.filter(o => {
    const matchesStatus = orderStatusFilter === 'All' || o.orderStatus === orderStatusFilter;
    const matchesSearch = !orderSearch ||
      o.orderId.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.customerName.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.customerEmail.toLowerCase().includes(orderSearch.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <Container maxWidth="xl" className="py-6 space-y-6">
      {/* Admin Header Title */}
      <Box className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-3xl shadow-xl">
        <Box>
          <Box className="flex items-center gap-2 mb-1">
            <Typography variant="h5" className="font-extrabold tracking-tight">
              Control Center & Management Dashboard
            </Typography>
            <Chip
              label={currentUser.roleTitle}
              color="warning"
              size="small"
              className="font-bold text-xs"
            />
          </Box>
          <Typography variant="body2" className="text-slate-300 text-xs">
            Logged in as <strong className="text-amber-400">{currentUser.username}</strong> • Access: {currentUser.accessLevel}
          </Typography>
        </Box>

        <Box className="flex items-center gap-2">
          <Button
            variant="outlined"
            size="small"
            startIcon={<RefreshCw size={16} />}
            onClick={() => { onRefreshData(); fetchStats(); }}
            className="border-slate-700 text-white font-bold"
          >
            Refresh Data
          </Button>
          <Button
            variant="contained"
            color="warning"
            size="small"
            startIcon={<Shield size={16} />}
            onClick={onOpenRoleModal}
            className="font-bold shadow-md"
          >
            Switch Role
          </Button>
        </Box>
      </Box>

      {/* Admin Navigation Tabs */}
      <Paper className="rounded-2xl border border-slate-200 dark:border-slate-800">
        <Tabs
          value={tabIndex}
          onChange={(_, val) => setTabIndex(val)}
          variant="scrollable"
          scrollButtons="auto"
          className="border-b border-slate-200 dark:border-slate-700"
        >
          <Tab
            label="1. Executive Overview"
            icon={<TrendingUp size={18} />}
            iconPosition="start"
            className="font-bold text-xs py-3"
          />
          <Tab
            label={`2. Products & Stock (${products.length})`}
            icon={<Boxes size={18} />}
            iconPosition="start"
            disabled={!isInventoryAdmin}
            className="font-bold text-xs py-3"
          />
          <Tab
            label={`3. Orders Pipeline (${orders.length})`}
            icon={<ShoppingBag size={18} />}
            iconPosition="start"
            disabled={!isSupportExec}
            className="font-bold text-xs py-3"
          />
          <Tab
            label="4. Roles & Permissions"
            icon={<Shield size={18} />}
            iconPosition="start"
            disabled={!isSuperAdmin}
            className="font-bold text-xs py-3"
          />
        </Tabs>

        {/* Tab 0: Executive Overview */}
        {tabIndex === 0 && (
          <Box className="p-6 space-y-6">
            {/* 4 Metric Cards */}
            <Box className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Paper className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-blue-50 to-indigo-50/50 dark:from-slate-900 dark:to-slate-900">
                <Box className="flex items-center justify-between">
                  <Typography variant="caption" className="font-extrabold uppercase text-slate-500">
                    Total Revenue
                  </Typography>
                  <TrendingUp size={20} className="text-blue-600" />
                </Box>
                <Typography variant="h4" className="font-black text-slate-900 dark:text-white mt-1">
                  ₹{stats?.totalRevenue?.toLocaleString('en-IN') || 0}
                </Typography>
                <Typography variant="caption" className="text-emerald-600 font-bold text-[11px] block mt-1">
                  +18.4% from recent orders
                </Typography>
              </Paper>

              <Paper className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-emerald-50 to-teal-50/50 dark:from-slate-900 dark:to-slate-900">
                <Box className="flex items-center justify-between">
                  <Typography variant="caption" className="font-extrabold uppercase text-slate-500">
                    Total Orders
                  </Typography>
                  <ShoppingBag size={20} className="text-emerald-600" />
                </Box>
                <Typography variant="h4" className="font-black text-slate-900 dark:text-white mt-1">
                  {stats?.totalOrders || orders.length}
                </Typography>
                <Typography variant="caption" className="text-slate-500 font-medium text-[11px] block mt-1">
                  All customer transactions
                </Typography>
              </Paper>

              <Paper className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-sky-50 to-blue-50/50 dark:from-slate-900 dark:to-slate-900">
                <Box className="flex items-center justify-between">
                  <Typography variant="caption" className="font-extrabold uppercase text-slate-500">
                    Active Products
                  </Typography>
                  <Package size={20} className="text-sky-600" />
                </Box>
                <Typography variant="h4" className="font-black text-slate-900 dark:text-white mt-1">
                  {stats?.totalProducts || products.length}
                </Typography>
                <Typography variant="caption" className="text-slate-500 font-medium text-[11px] block mt-1">
                  Streetwear catalog items
                </Typography>
              </Paper>

              <Paper className="p-4 rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-gradient-to-br from-amber-50 to-orange-50/50 dark:from-slate-900 dark:to-slate-900">
                <Box className="flex items-center justify-between">
                  <Typography variant="caption" className="font-extrabold uppercase text-amber-700 dark:text-amber-400">
                    Low Stock Alerts
                  </Typography>
                  <AlertTriangle size={20} className="text-amber-600" />
                </Box>
                <Typography variant="h4" className="font-black text-amber-700 dark:text-amber-400 mt-1">
                  {stats?.lowStockCount || products.filter(p => p.stock <= 10).length}
                </Typography>
                <Typography variant="caption" className="text-amber-600 font-bold text-[11px] block mt-1">
                  Requires stock replenishment
                </Typography>
              </Paper>
            </Box>

            {/* Low Stock Warning Table */}
            <Box className="space-y-3">
              <Typography variant="h6" className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle size={20} className="text-amber-500" />
                Low Stock Inventory Items (Stock ≤ 10)
              </Typography>

              {products.filter(p => p.stock <= 10).length === 0 ? (
                <Alert severity="success" className="rounded-2xl">
                  All products have sufficient stock levels!
                </Alert>
              ) : (
                <Table className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                  <TableHead className="bg-slate-50 dark:bg-slate-800">
                    <TableRow>
                      <TableCell className="font-bold text-xs">Product Name</TableCell>
                      <TableCell className="font-bold text-xs">Category</TableCell>
                      <TableCell className="font-bold text-xs">Current Stock</TableCell>
                      <TableCell className="font-bold text-xs">Quick Refill Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {products.filter(p => p.stock <= 10).map((p) => (
                      <TableRow key={p._id}>
                        <TableCell className="font-bold text-sm">{p.name}</TableCell>
                        <TableCell><Chip label={p.category} size="small" /></TableCell>
                        <TableCell>
                          <Chip
                            label={`${p.stock} Units Left`}
                            color={p.stock <= 0 ? 'error' : 'warning'}
                            size="small"
                            className="font-bold"
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => handleQuickStockUpdate(p, 50)}
                            className="font-bold text-xs"
                          >
                            Add +50 Units
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Box>
          </Box>
        )}

        {/* Tab 1: Products & Stock Management (Multer Dynamic Media Uploads) */}
        {tabIndex === 1 && (
          <Box className="p-6 space-y-4">
            <Box className="flex flex-wrap items-center justify-between gap-4">
              <Box>
                <Typography variant="h6" className="font-extrabold text-slate-900 dark:text-white">
                  Product Management & Dynamic Media Storage
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Add new streetwear items with dynamic Multer media storage upload, edit prices, sizes & stock
                </Typography>
              </Box>

              <Button
                variant="contained"
                color="primary"
                startIcon={<Plus size={18} />}
                onClick={handleOpenAddProduct}
                className="font-bold py-2.5 px-4 shadow-md"
              >
                Add New Product
              </Button>
            </Box>

            {/* Products Table */}
            <Table className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <TableHead className="bg-slate-50 dark:bg-slate-800">
                <TableRow>
                  <TableCell className="font-bold text-xs">Media</TableCell>
                  <TableCell className="font-bold text-xs">Name & Specs</TableCell>
                  <TableCell className="font-bold text-xs">Category</TableCell>
                  <TableCell className="font-bold text-xs">Price</TableCell>
                  <TableCell className="font-bold text-xs">Stock Level</TableCell>
                  <TableCell className="font-bold text-xs">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {products.map((p) => (
                  <TableRow key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <TableCell>
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-12 h-14 object-cover rounded-lg border border-slate-200 dark:border-slate-700"
                        onError={(e: any) => {
                          e.target.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80';
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2" className="font-bold text-sm">
                        {p.name}
                      </Typography>
                      <Typography variant="caption" className="text-slate-500 text-xs block">
                        Gender: {p.gender} • Sizes: {p.sizes?.join(', ')}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={p.category} size="small" className="font-semibold text-xs" />
                    </TableCell>
                    <TableCell className="font-extrabold text-blue-600">
                      ₹{p.price.toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell>
                      <Box className="flex items-center gap-1">
                        <Chip
                          label={p.stock <= 0 ? 'Out of Stock' : `${p.stock} in Stock`}
                          color={p.stock <= 0 ? 'error' : p.stock <= 10 ? 'warning' : 'success'}
                          size="small"
                          className="font-bold text-[11px]"
                        />
                        <IconButton
                          size="small"
                          onClick={() => handleQuickStockUpdate(p, 10)}
                          title="Add 10 Stock"
                          className="text-blue-600"
                        >
                          <Plus size={14} />
                        </IconButton>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box className="flex items-center gap-1">
                        <IconButton
                          size="small"
                          onClick={() => handleOpenEditProduct(p)}
                          color="primary"
                        >
                          <Edit size={18} />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteProduct(p._id)}
                          color="error"
                        >
                          <Trash2 size={18} />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )}

        {/* Tab 2: Orders Management Pipeline */}
        {tabIndex === 2 && (
          <Box className="p-6 space-y-4">
            <Box className="flex flex-wrap items-center justify-between gap-3">
              <Box>
                <Typography variant="h6" className="font-extrabold text-slate-900 dark:text-white">
                  Customer Orders Pipeline & Support Queries
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Update order status (Placed → Processing → Shipped → Delivered), manage queries & add support notes
                </Typography>
              </Box>

              <Box className="flex items-center gap-2">
                <TextField
                  placeholder="Search by Order ID or Name..."
                  size="small"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: <Search size={16} className="text-slate-400 mr-1" />
                    }
                  }}
                  className="w-64"
                />

                <FormControl size="small" className="min-w-[130px]">
                  <Select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    className="text-xs font-bold"
                  >
                    <MenuItem value="All">All Statuses</MenuItem>
                    <MenuItem value="Placed">Placed</MenuItem>
                    <MenuItem value="Processing">Processing</MenuItem>
                    <MenuItem value="Shipped">Shipped</MenuItem>
                    <MenuItem value="Delivered">Delivered</MenuItem>
                    <MenuItem value="Cancelled">Cancelled</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </Box>

            {/* Orders Table */}
            <Table className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <TableHead className="bg-slate-50 dark:bg-slate-800">
                <TableRow>
                  <TableCell className="font-bold text-xs">Order ID</TableCell>
                  <TableCell className="font-bold text-xs">Customer Details</TableCell>
                  <TableCell className="font-bold text-xs">Items Purchased</TableCell>
                  <TableCell className="font-bold text-xs">Total Amount</TableCell>
                  <TableCell className="font-bold text-xs">Current Status</TableCell>
                  <TableCell className="font-bold text-xs">Support Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-slate-400 font-medium">
                      No matching orders found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrders.map((o) => (
                    <TableRow key={o._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <TableCell className="font-mono font-bold text-xs text-blue-600">
                        {o.orderId}
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle2" className="font-bold text-xs">
                          {o.customerName}
                        </Typography>
                        <Typography variant="caption" className="text-slate-500 text-[11px] block">
                          {o.customerEmail} • {o.customerMobile}
                        </Typography>
                        <Typography variant="caption" className="text-slate-400 text-[10px] block line-clamp-1">
                          {o.shippingAddress?.city}, {o.shippingAddress?.state}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" className="text-xs font-medium">
                          {o.items?.map(i => `${i.name} (x${i.quantity})`).join(', ')}
                        </Typography>
                      </TableCell>
                      <TableCell className="font-extrabold text-slate-900 dark:text-white">
                        ₹{o.totalAmount?.toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={o.orderStatus}
                          color={
                            o.orderStatus === 'Delivered' ? 'success' :
                            o.orderStatus === 'Shipped' ? 'info' :
                            o.orderStatus === 'Processing' ? 'warning' : 'default'
                          }
                          size="small"
                          className="font-bold text-[11px]"
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => {
                            setSelectedOrderForStatus(o);
                            setNewOrderStatus(o.orderStatus);
                            setNewSupportNotes(o.supportNotes || '');
                          }}
                          className="font-bold text-xs"
                        >
                          Update Status
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Box>
        )}

        {/* Tab 3: System Roles & Permissions Matrix */}
        {tabIndex === 3 && (
          <Box className="p-6 space-y-6">
            <Typography variant="h6" className="font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Shield className="text-amber-500" size={22} />
              Role-Based Access Control Matrix (RBAC)
            </Typography>

            <Box className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Paper className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <Typography variant="subtitle1" className="font-bold text-slate-800 dark:text-slate-100 border-b pb-2">
                  System Credentials Overview
                </Typography>

                <Box className="space-y-2 text-xs">
                  <Box className="flex justify-between items-center p-2 bg-amber-50 dark:bg-slate-800 rounded-lg">
                    <span><strong>1. Super Admin:</strong> kingadmin / king123</span>
                    <Chip label="Full System Control (100%)" color="warning" size="small" />
                  </Box>
                  <Box className="flex justify-between items-center p-2 bg-emerald-50 dark:bg-slate-800 rounded-lg">
                    <span><strong>2. Inventory Admin:</strong> inventoryuser / inventory123</span>
                    <Chip label="Products & Stock Control" color="secondary" size="small" />
                  </Box>
                  <Box className="flex justify-between items-center p-2 bg-sky-50 dark:bg-slate-800 rounded-lg">
                    <span><strong>3. Support Exec:</strong> supportuser / support123</span>
                    <Chip label="Orders & Customer Queries" color="info" size="small" />
                  </Box>
                  <Box className="flex justify-between items-center p-2 bg-indigo-50 dark:bg-slate-800 rounded-lg">
                    <span><strong>4. Customer:</strong> custmeruser / customer123</span>
                    <Chip label="Shopping & Profile" color="primary" size="small" />
                  </Box>
                </Box>
              </Paper>

              <Paper className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <Typography variant="subtitle1" className="font-bold text-slate-800 dark:text-slate-100 border-b pb-2 flex items-center gap-2">
                  <Database size={18} className="text-blue-600" />
                  Dynamic Backend Engine Status
                </Typography>

                <Box className="space-y-2 text-xs">
                  <Box className="flex justify-between items-center p-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    <span>Database Engine:</span>
                    <strong className="text-emerald-600">MongoDB / High-Performance Local Engine</strong>
                  </Box>
                  <Box className="flex justify-between items-center p-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    <span>Dynamic Media Uploads:</span>
                    <strong className="text-blue-600">Multer Active (/uploads)</strong>
                  </Box>
                  <Box className="flex justify-between items-center p-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    <span>UI Component Framework:</span>
                    <strong className="text-indigo-600">Material UI (MUI v6)</strong>
                  </Box>
                </Box>
              </Paper>
            </Box>
          </Box>
        )}
      </Paper>

      {/* Add / Edit Product Modal with Multer Upload */}
      <Dialog open={productModalOpen} onClose={() => setProductModalOpen(false)} maxWidth="md" fullWidth slotProps={{ paper: { sx: { borderRadius: 4 } } }}>
        <form onSubmit={handleSaveProduct}>
          <DialogTitle className="font-extrabold border-b border-slate-100 dark:border-slate-800">
            {editingProduct ? 'Edit Product Details & Stock' : 'Add New Streetwear Product (Multer Upload)'}
          </DialogTitle>

          <DialogContent className="py-4 space-y-4">
            {productFormError && (
              <Alert severity="error" className="rounded-xl">{productFormError}</Alert>
            )}

            <Box className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <Box className="sm:col-span-8">
                <TextField
                  label="Product Title"
                  fullWidth
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="e.g. Men's Oversized Heavy Cotton T-Shirt"
                />
              </Box>
              <Box className="sm:col-span-4">
                <TextField
                  label="Price (₹)"
                  type="number"
                  fullWidth
                  required
                  value={prodPrice}
                  onChange={(e) => setProdPrice(e.target.value)}
                />
              </Box>

              <Box className="sm:col-span-12">
                <TextField
                  label="Description"
                  fullWidth
                  multiline
                  rows={2}
                  required
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="100% pure heavy cotton oversized t-shirt with a comfortable streetwear fit..."
                />
              </Box>

              <Box className="sm:col-span-4">
                <FormControl fullWidth size="small">
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={prodCat}
                    label="Category"
                    onChange={(e) => setProdCat(e.target.value)}
                  >
                    <MenuItem value="T-Shirts">T-Shirts</MenuItem>
                    <MenuItem value="Jeans">Jeans</MenuItem>
                    <MenuItem value="Hoodies">Hoodies</MenuItem>
                    <MenuItem value="Shirts">Shirts</MenuItem>
                    <MenuItem value="Dresses">Dresses</MenuItem>
                    <MenuItem value="Footwear">Footwear</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Box className="sm:col-span-4">
                <FormControl fullWidth size="small">
                  <InputLabel>Gender Target</InputLabel>
                  <Select
                    value={prodGender}
                    label="Gender Target"
                    onChange={(e) => setProdGender(e.target.value as any)}
                  >
                    <MenuItem value="Men">Men</MenuItem>
                    <MenuItem value="Women">Women</MenuItem>
                    <MenuItem value="Unisex">Unisex</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Box className="sm:col-span-4">
                <TextField
                  label="Initial Stock Units"
                  type="number"
                  fullWidth
                  required
                  value={prodStock}
                  onChange={(e) => setProdStock(e.target.value)}
                />
              </Box>

              {/* Multer File Upload or Image URL */}
              <Box className="sm:col-span-12">
                <Paper className="p-4 border-2 border-dashed border-slate-300 dark:border-slate-700 text-center rounded-2xl bg-slate-50 dark:bg-slate-900 space-y-2">
                  <Upload size={24} className="mx-auto text-blue-600" />
                  <Typography variant="subtitle2" className="font-bold text-xs">
                    Upload Product Image via Multer Storage
                  </Typography>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setSelectedImageFile(e.target.files?.[0] || null)}
                    className="block mx-auto text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />

                  <Typography variant="caption" className="text-slate-400 block text-[10px]">
                    OR paste image URL below:
                  </Typography>

                  <TextField
                    placeholder="https://images.unsplash.com/photo-..."
                    fullWidth
                    size="small"
                    value={prodImageUrl}
                    onChange={(e) => setProdImageUrl(e.target.value)}
                  />
                </Paper>
              </Box>
            </Box>
          </DialogContent>

          <DialogActions className="px-6 pb-4">
            <Button onClick={() => setProductModalOpen(false)} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" disabled={submittingProduct} className="font-bold">
              {submittingProduct ? <CircularProgress size={20} color="inherit" /> : 'Save Product'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Order Status Update Modal */}
      <Dialog open={Boolean(selectedOrderForStatus)} onClose={() => setSelectedOrderForStatus(null)} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: 4 } } }}>
        <DialogTitle className="font-extrabold border-b">
          Update Order Status: {selectedOrderForStatus?.orderId}
        </DialogTitle>
        <DialogContent className="py-4 space-y-4">
          <FormControl fullWidth size="small">
            <InputLabel>Order Pipeline Status</InputLabel>
            <Select
              value={newOrderStatus}
              label="Order Pipeline Status"
              onChange={(e) => setNewOrderStatus(e.target.value)}
            >
              <MenuItem value="Placed">Placed</MenuItem>
              <MenuItem value="Processing">Processing</MenuItem>
              <MenuItem value="Shipped">Shipped</MenuItem>
              <MenuItem value="Delivered">Delivered</MenuItem>
              <MenuItem value="Cancelled">Cancelled</MenuItem>
            </Select>
          </FormControl>

          <TextField
            label="Support Notes / Internal Notes"
            fullWidth
            multiline
            rows={3}
            value={newSupportNotes}
            onChange={(e) => setNewSupportNotes(e.target.value)}
            placeholder="e.g. Order verified and dispatched via BlueDart Express."
          />
        </DialogContent>
        <DialogActions className="px-6 pb-4">
          <Button onClick={() => setSelectedOrderForStatus(null)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={handleUpdateOrderStatus} className="font-bold">Save Status</Button>
        </DialogActions>
      </Dialog>

    </Container>
  );
};
