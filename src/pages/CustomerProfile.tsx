import React from 'react';
import {
  Container,
  Paper,
  Box,
  Typography,
  Chip,
  Card,
  CardContent,
  CardMedia,
  Button,
  Grid,
  Divider,
  Avatar
} from '@mui/material';
import { ShoppingBag, Truck, CheckCircle2, Clock, UserCheck, Shield } from 'lucide-react';
import { Order, User } from '../types';

interface CustomerProfileProps {
  currentUser: User;
  orders: Order[];
  onOpenRoleModal: () => void;
  onBackToShop: () => void;
}

export const CustomerProfile: React.FC<CustomerProfileProps> = ({
  currentUser,
  orders,
  onOpenRoleModal,
  onBackToShop
}) => {
  // Filter orders for current user email or show all if customer
  const userOrders = orders.filter(o =>
    o.customerEmail.toLowerCase() === currentUser.email.toLowerCase() ||
    currentUser.role !== 'customer'
  );

  return (
    <Container maxWidth="lg" className="py-8 space-y-6">
      {/* Profile Header Card */}
      <Paper className="p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-900 text-white shadow-xl flex flex-wrap items-center justify-between gap-4">
        <Box className="flex items-center gap-4">
          <Avatar sx={{ width: 64, height: 64, bgcolor: 'secondary.main', fontSize: 24 }} className="font-extrabold shadow-md">
            {currentUser.username.substring(0, 2).toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="h5" className="font-extrabold flex items-center gap-2">
              {currentUser.username}
              <Chip label={currentUser.roleTitle} color="secondary" size="small" className="font-bold text-xs" />
            </Typography>
            <Typography variant="body2" className="text-slate-300 text-xs mt-0.5">
              Email: {currentUser.email} • Mobile: {currentUser.mobile || '+91 98765 00000'}
            </Typography>
            <Typography variant="caption" className="text-blue-400 font-semibold block mt-1">
              Access Level: {currentUser.accessLevel}
            </Typography>
          </Box>
        </Box>

        <Box className="flex items-center gap-2">
          <Button variant="outlined" color="inherit" onClick={onOpenRoleModal} size="small" className="font-bold">
            Switch Role
          </Button>
          <Button variant="contained" color="primary" onClick={onBackToShop} size="small" className="font-bold">
            Shop Catalog
          </Button>
        </Box>
      </Paper>

      {/* Order History Timeline */}
      <Paper className="p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
        <Typography variant="h6" className="font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <ShoppingBag className="text-blue-600" size={22} />
          My Orders & Delivery History ({userOrders.length})
        </Typography>

        {userOrders.length === 0 ? (
          <Box className="text-center py-12 text-slate-400">
            <ShoppingBag size={48} className="mx-auto mb-2 opacity-30" />
            <Typography variant="subtitle1" className="font-bold">No past orders found</Typography>
            <Typography variant="body2" color="text.secondary" className="text-xs mt-1">
              Place your first order to track live delivery updates!
            </Typography>
            <Button variant="contained" onClick={onBackToShop} className="mt-4 font-bold">
              Start Shopping
            </Button>
          </Box>
        ) : (
          <Box className="space-y-4">
            {userOrders.map((order) => (
              <Card key={order._id || order.orderId} className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                <CardContent className="p-5 space-y-3">
                  <Box className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <Box>
                      <Typography variant="subtitle2" className="font-mono font-bold text-blue-600">
                        {order.orderId}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" className="text-[11px]">
                        Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </Typography>
                    </Box>

                    <Chip
                      label={order.orderStatus}
                      color={
                        order.orderStatus === 'Delivered' ? 'success' :
                        order.orderStatus === 'Shipped' ? 'info' :
                        order.orderStatus === 'Processing' ? 'warning' : 'default'
                      }
                      size="small"
                      className="font-bold text-xs"
                    />
                  </Box>

                  {/* Items list */}
                  <Box className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {order.items?.map((item, idx) => (
                      <Box key={idx} className="flex gap-3 items-center">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-12 h-14 object-cover rounded-lg border border-slate-200 dark:border-slate-700"
                          onError={(e: any) => {
                            e.target.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80';
                          }}
                        />
                        <Box>
                          <Typography variant="body2" className="font-bold text-xs line-clamp-1">
                            {item.name}
                          </Typography>
                          <Typography variant="caption" className="text-slate-500 text-[11px] block">
                            Size: {item.size} • Color: {item.color} • Qty: {item.quantity}
                          </Typography>
                          <Typography variant="caption" className="font-bold text-blue-600 text-xs">
                            ₹{item.price?.toLocaleString('en-IN')}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>

                  <Divider />

                  <Box className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                    <Typography variant="caption" className="text-slate-500">
                      Shipping to: <strong>{order.shippingAddress?.street}, {order.shippingAddress?.city}</strong>
                    </Typography>
                    <Typography variant="subtitle1" className="font-black text-slate-900 dark:text-white">
                      Total: ₹{order.totalAmount?.toLocaleString('en-IN')}
                    </Typography>
                  </Box>

                  {order.supportNotes && (
                    <Box className="p-2 bg-amber-50 dark:bg-slate-800 rounded-lg text-[11px] text-amber-800 dark:text-amber-300 font-medium">
                      <strong>Support Note:</strong> {order.supportNotes}
                    </Box>
                  )}
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Paper>
    </Container>
  );
};
