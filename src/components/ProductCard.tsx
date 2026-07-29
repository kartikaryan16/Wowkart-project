import React, { useState } from 'react';
import {
  Card,
  CardMedia,
  CardContent,
  Typography,
  Button,
  Box,
  Chip,
  IconButton,
  Tooltip,
  Rating
} from '@mui/material';
import { ShoppingCart, Heart, Eye, Check } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, size: string, color: string) => void;
  onToggleWishlist: (productId: string) => void;
  isWishlisted: boolean;
  onQuickView: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
  onQuickView
}) => {
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes?.[0] || 'M');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors?.[0] || 'Black');
  const [addedSuccess, setAddedSuccess] = useState(false);

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product, selectedSize, selectedColor);
    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 1500);
  };

  const getStockChip = () => {
    if (product.stock <= 0) {
      return <Chip label="Out of Stock" color="error" size="small" className="font-bold text-[10px]" />;
    } else if (product.stock <= 10) {
      return <Chip label={`Only ${product.stock} Left!`} color="warning" size="small" className="font-bold text-[10px]" />;
    }
    return <Chip label={`In Stock (${product.stock})`} color="success" size="small" className="font-semibold text-[10px]" />;
  };

  return (
    <Card
      className="group relative flex flex-col h-full transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer overflow-hidden border border-slate-200 dark:border-slate-800"
      onClick={() => onQuickView(product)}
    >
      {/* Top Image Container */}
      <Box className="relative overflow-hidden bg-slate-100 dark:bg-slate-800 aspect-[4/5]">
        <CardMedia
          component="img"
          image={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e: any) => {
            e.target.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80';
          }}
        />

        {/* Top Badges */}
        <Box className="absolute top-3 left-3 flex flex-col gap-1 items-start z-10">
          <Chip
            label={product.gender}
            size="small"
            className="bg-slate-900/80 text-white backdrop-blur-md text-[10px] font-bold uppercase tracking-wider"
          />
          <Chip
            label={product.category}
            size="small"
            className="bg-white/90 dark:bg-slate-900/90 text-slate-800 dark:text-slate-100 backdrop-blur-md text-[10px] font-semibold"
          />
        </Box>

        {/* Wishlist Button */}
        <Box className="absolute top-3 right-3 z-10">
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product._id);
            }}
            className={`backdrop-blur-md transition-colors ${
              isWishlisted
                ? 'bg-rose-500 text-white hover:bg-rose-600'
                : 'bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:bg-white'
            }`}
          >
            <Heart size={18} className={isWishlisted ? 'fill-current' : ''} />
          </IconButton>
        </Box>

        {/* Quick View Hover Button */}
        <Box className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
          <Button
            variant="contained"
            size="small"
            startIcon={<Eye size={16} />}
            className="bg-white text-slate-900 font-bold shadow-lg rounded-full pointer-events-auto"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
          >
            Quick View
          </Button>
        </Box>
      </Box>

      {/* Card Content Body */}
      <CardContent className="flex-1 flex flex-col justify-between p-4 bg-white dark:bg-slate-900">
        <Box>
          <Box className="flex items-center justify-between gap-2 mb-1">
            {getStockChip()}
            <Rating value={4.5} precision={0.5} size="small" readOnly />
          </Box>

          <Typography
            variant="subtitle1"
            className="font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-blue-600 transition-colors"
          >
            {product.name}
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            className="line-clamp-2 text-xs my-1 text-slate-500 dark:text-slate-400"
          >
            {product.description}
          </Typography>
        </Box>

        {/* Size Selection Chips */}
        <Box className="my-2" onClick={(e) => e.stopPropagation()}>
          <Typography variant="caption" className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
            Size: <span className="text-slate-700 dark:text-slate-200">{selectedSize}</span>
          </Typography>
          <Box className="flex items-center gap-1">
            {product.sizes?.map((sz) => (
              <button
                key={sz}
                onClick={() => setSelectedSize(sz)}
                className={`text-[11px] font-bold px-2 py-0.5 rounded border transition-all ${
                  selectedSize === sz
                    ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400 hover:border-slate-400'
                }`}
              >
                {sz}
              </button>
            ))}
          </Box>
        </Box>

        {/* Price & Add To Cart Button */}
        <Box className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <Box>
            <Typography variant="caption" className="text-[10px] uppercase font-bold text-slate-400 block">
              Price
            </Typography>
            <Typography variant="h6" className="font-extrabold text-slate-900 dark:text-white leading-none">
              ₹{product.price.toLocaleString('en-IN')}
            </Typography>
          </Box>

          <Button
            variant="contained"
            size="small"
            disabled={product.stock <= 0}
            onClick={handleAddToCartClick}
            startIcon={addedSuccess ? <Check size={16} /> : <ShoppingCart size={16} />}
            color={addedSuccess ? 'success' : 'primary'}
            className="font-bold rounded-lg shadow-sm"
          >
            {addedSuccess ? 'Added!' : 'Add to Cart'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};
