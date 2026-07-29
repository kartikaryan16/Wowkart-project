import React from 'react';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Button,
  Divider,
  Card,
  CardMedia,
  CardContent,
  Chip
} from '@mui/material';
import { X, Trash2, Plus, Minus, ShoppingCart, ArrowRight } from 'lucide-react';
import { CartItem } from '../types';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout
}) => {
  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.05); // 5% GST
  const shipping = subtotal > 1500 || subtotal === 0 ? 0 : 99;
  const total = subtotal + tax + shipping;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: { sx: { width: { xs: '100%', sm: 420 }, bgcolor: 'background.paper' } }
      }}
    >
      <Box className="flex flex-col h-full">
        {/* Drawer Header */}
        <Box className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900">
          <Box className="flex items-center gap-2">
            <ShoppingCart size={22} className="text-blue-600" />
            <Typography variant="h6" className="font-extrabold text-slate-900 dark:text-white">
              Your Cart ({cartItems.length})
            </Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <X size={20} />
          </IconButton>
        </Box>

        {/* Drawer Content */}
        <Box className="flex-1 overflow-y-auto p-4 space-y-3">
          {cartItems.length === 0 ? (
            <Box className="text-center py-16 text-slate-400">
              <ShoppingCart size={54} className="mx-auto mb-3 opacity-30 text-slate-400" />
              <Typography variant="subtitle1" className="font-bold text-slate-600 dark:text-slate-300">
                Your cart is empty
              </Typography>
              <Typography variant="body2" color="text.secondary" className="text-xs mt-1">
                Explore our catalog and add items to get started!
              </Typography>
            </Box>
          ) : (
            cartItems.map((item, idx) => (
              <Card key={`${item.product._id}-${item.selectedSize}-${item.selectedColor}-${idx}`} className="flex gap-3 p-2 relative border border-slate-200 dark:border-slate-800">
                <CardMedia
                  component="img"
                  image={item.product.imageUrl}
                  alt={item.product.name}
                  className="w-20 h-24 object-cover rounded-lg"
                  onError={(e: any) => {
                    e.target.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80';
                  }}
                />
                <CardContent className="flex-1 p-1 flex flex-col justify-between">
                  <Box>
                    <Box className="flex items-start justify-between">
                      <Typography variant="subtitle2" className="font-bold text-xs line-clamp-1 pr-4">
                        {item.product.name}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => onRemoveItem(idx)}
                        className="text-slate-400 hover:text-rose-500 p-0.5"
                      >
                        <Trash2 size={16} />
                      </IconButton>
                    </Box>

                    <Box className="flex items-center gap-1.5 mt-1">
                      <Chip label={`Size: ${item.selectedSize}`} size="small" className="text-[10px] font-bold h-5" />
                      <Chip label={`Color: ${item.selectedColor}`} size="small" className="text-[10px] font-bold h-5" />
                    </Box>
                  </Box>

                  <Box className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <Typography variant="subtitle2" className="font-extrabold text-blue-600">
                      ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                    </Typography>

                    <Box className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg">
                      <IconButton
                        size="small"
                        onClick={() => onUpdateQuantity(idx, -1)}
                        className="p-1 text-slate-600"
                      >
                        <Minus size={14} />
                      </IconButton>
                      <span className="px-2 text-xs font-bold">{item.quantity}</span>
                      <IconButton
                        size="small"
                        onClick={() => onUpdateQuantity(idx, 1)}
                        className="p-1 text-slate-600"
                      >
                        <Plus size={14} />
                      </IconButton>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))
          )}
        </Box>

        {/* Drawer Footer Summary & Checkout */}
        {cartItems.length > 0 && (
          <Box className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-2">
            <Box className="space-y-1 text-xs">
              <Box className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </Box>
              <Box className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>GST (5%)</span>
                <span>₹{tax.toLocaleString('en-IN')}</span>
              </Box>
              <Box className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Shipping Fee</span>
                <span>{shipping === 0 ? <strong className="text-emerald-600">FREE</strong> : `₹${shipping}`}</span>
              </Box>
              <Divider className="my-1" />
              <Box className="flex justify-between text-base font-extrabold text-slate-900 dark:text-white pt-1">
                <span>Total Amount</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </Box>
            </Box>

            <Button
              variant="contained"
              color="primary"
              fullWidth
              size="large"
              onClick={() => {
                onClose();
                onProceedToCheckout();
              }}
              endIcon={<ArrowRight size={18} />}
              className="font-bold py-3 mt-2 shadow-md"
            >
              Checkout (₹{total.toLocaleString('en-IN')})
            </Button>
          </Box>
        )}
      </Box>
    </Drawer>
  );
};
