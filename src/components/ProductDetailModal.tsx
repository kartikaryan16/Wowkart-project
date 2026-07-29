import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  Typography,
  Box,
  Button,
  Chip,
  IconButton,
  Rating,
  Divider,
  Grid
} from '@mui/material';
import { X, ShoppingCart, Heart, ShieldCheck, Truck, RefreshCw, Check } from 'lucide-react';
import { Product } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  open: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, color: string) => void;
  onToggleWishlist: (productId: string) => void;
  isWishlisted: boolean;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  open,
  onClose,
  onAddToCart,
  onToggleWishlist,
  isWishlisted
}) => {
  if (!product) return null;

  const [selectedSize, setSelectedSize] = useState<string>(product.sizes?.[0] || 'M');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors?.[0] || 'Black');
  const [addedSuccess, setAddedSuccess] = useState(false);

  const handleAddToCart = () => {
    onAddToCart(product, selectedSize, selectedColor);
    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 1500);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth slotProps={{ paper: { sx: { borderRadius: 4, overflow: 'hidden' } } }}>
      <Box className="relative">
        <IconButton
          onClick={onClose}
          className="absolute top-3 right-3 z-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shadow-sm"
        >
          <X size={20} />
        </IconButton>

        <DialogContent className="p-0">
          <Box className="grid grid-cols-1 md:grid-cols-2">
            {/* Left Column: Product Media Gallery */}
            <Box className="bg-slate-100 dark:bg-slate-800 p-6 flex flex-col justify-center items-center relative min-h-[350px]">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="max-h-[380px] w-auto object-contain rounded-xl shadow-lg"
                onError={(e: any) => {
                  e.target.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80';
                }}
              />
              <Box className="absolute bottom-4 left-4 flex gap-2">
                <Chip label={product.gender} color="primary" size="small" className="font-bold text-xs" />
                <Chip label={product.category} color="secondary" size="small" className="font-bold text-xs" />
              </Box>
            </Box>

            {/* Right Column: Product Specs & Options */}
            <Box className="p-6 flex flex-col justify-between">
              <Box className="space-y-3">
                <Box className="flex items-center justify-between">
                  <Rating value={4.8} precision={0.1} size="small" readOnly />
                  <Typography variant="caption" className="text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-full">
                    {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
                  </Typography>
                </Box>

                <Typography variant="h5" className="font-extrabold text-slate-900 dark:text-white leading-tight">
                  {product.name}
                </Typography>

                <Typography variant="h4" className="font-black text-blue-600 my-1">
                  ₹{product.price.toLocaleString('en-IN')}
                  <span className="text-xs text-slate-400 font-normal ml-2">Inclusive of all taxes</span>
                </Typography>

                <Typography variant="body2" color="text.secondary" className="text-sm leading-relaxed">
                  {product.description}
                </Typography>

                <Divider className="my-3" />

                {/* Available Sizes */}
                <Box>
                  <Typography variant="subtitle2" className="font-bold text-xs uppercase text-slate-400 mb-1">
                    Select Size: <span className="text-slate-900 dark:text-white">{selectedSize}</span>
                  </Typography>
                  <Box className="flex flex-wrap gap-2">
                    {product.sizes?.map((size) => (
                      <Button
                        key={size}
                        variant={selectedSize === size ? 'contained' : 'outlined'}
                        size="small"
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-[44px] font-bold ${selectedSize === size ? 'bg-slate-900 text-white' : ''}`}
                      >
                        {size}
                      </Button>
                    ))}
                  </Box>
                </Box>

                {/* Available Colors */}
                <Box className="mt-3">
                  <Typography variant="subtitle2" className="font-bold text-xs uppercase text-slate-400 mb-1">
                    Select Color: <span className="text-slate-900 dark:text-white">{selectedColor}</span>
                  </Typography>
                  <Box className="flex flex-wrap gap-2">
                    {product.colors?.map((color) => (
                      <Chip
                        key={color}
                        label={color}
                        clickable
                        color={selectedColor === color ? 'primary' : 'default'}
                        variant={selectedColor === color ? 'filled' : 'outlined'}
                        onClick={() => setSelectedColor(color)}
                        className="font-bold text-xs"
                      />
                    ))}
                  </Box>
                </Box>

                {/* Trust Badges */}
                <Box className="grid grid-cols-3 gap-2 py-3 bg-slate-50 dark:bg-slate-900 rounded-xl p-2 text-center text-[10px] font-medium text-slate-500">
                  <Box className="flex flex-col items-center gap-1">
                    <Truck size={16} className="text-blue-500" />
                    <span>Free Shipping</span>
                  </Box>
                  <Box className="flex flex-col items-center gap-1">
                    <RefreshCw size={16} className="text-emerald-500" />
                    <span>7 Days Return</span>
                  </Box>
                  <Box className="flex flex-col items-center gap-1">
                    <ShieldCheck size={16} className="text-indigo-500" />
                    <span>100% Authentic</span>
                  </Box>
                </Box>
              </Box>

              {/* Bottom Actions */}
              <Box className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <IconButton
                  onClick={() => onToggleWishlist(product._id)}
                  color={isWishlisted ? 'error' : 'default'}
                  className="border border-slate-200 dark:border-slate-700 p-3"
                >
                  <Heart size={20} className={isWishlisted ? 'fill-current' : ''} />
                </IconButton>

                <Button
                  variant="contained"
                  color={addedSuccess ? 'success' : 'primary'}
                  fullWidth
                  disabled={product.stock <= 0}
                  onClick={handleAddToCart}
                  startIcon={addedSuccess ? <Check size={18} /> : <ShoppingCart size={18} />}
                  className="font-bold text-base py-3 shadow-md"
                >
                  {addedSuccess ? 'Item Added to Cart!' : `Add to Cart • ₹${product.price}`}
                </Button>
              </Box>
            </Box>
          </Box>
        </DialogContent>
      </Box>
    </Dialog>
  );
};
