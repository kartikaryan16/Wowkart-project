import React, { useState } from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  Slider,
  FormControl,
  Select,
  MenuItem,
  Button,
  Chip,
  Skeleton
} from '@mui/material';
import { Filter, RotateCcw, SlidersHorizontal, Sparkles, Search } from 'lucide-react';
import { Product, FilterState } from '../types';
import { ProductCard } from '../components/ProductCard';

interface ShopProps {
  products: Product[];
  loading: boolean;
  filter: FilterState;
  onFilterChange: (newFilter: Partial<FilterState>) => void;
  onResetFilter: () => void;
  onAddToCart: (product: Product, size: string, color: string) => void;
  onToggleWishlist: (productId: string) => void;
  wishlist: string[];
  onQuickView: (product: Product) => void;
}

export const Shop: React.FC<ShopProps> = ({
  products,
  loading,
  filter,
  onFilterChange,
  onResetFilter,
  onAddToCart,
  onToggleWishlist,
  wishlist,
  onQuickView
}) => {
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  const categories = ['All', 'T-Shirts', 'Jeans', 'Hoodies', 'Shirts', 'Dresses', 'Footwear'];
  const genders = ['All', 'Men', 'Women', 'Unisex'];

  return (
    <Container maxWidth="xl" className="py-6 space-y-6">
      {/* Hero Promo Banner */}
      <Paper className="relative overflow-hidden rounded-3xl p-8 md:p-12 bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-900 text-white shadow-xl">
        <Box className="relative z-10 max-w-2xl space-y-4">
          <Chip
            icon={<Sparkles size={14} className="text-amber-400" />}
            label="Wowkart Collection 2026"
            size="small"
            className="bg-white/10 text-white backdrop-blur-md border border-white/20 font-bold"
          />
          <Typography variant="h3" className="font-black tracking-tight text-3xl md:text-5xl leading-tight">
            Premium Fashion & Everyday Streetwear
          </Typography>
          <Typography variant="body1" className="text-slate-300 text-sm md:text-base leading-relaxed">
            Shop 100% heavy combed cotton graphic tees, high-rise distressed jeans, thermal fleece hoodies, casual flannel shirts, and elegant floral midi dresses on Wowkart.
          </Typography>
        </Box>
        {/* Abstract Background Design Circles */}
        <Box className="absolute -right-16 -bottom-16 w-80 h-80 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
        <Box className="absolute right-32 top-0 w-60 h-60 rounded-full bg-indigo-500/10 blur-2xl pointer-events-none" />
      </Paper>

      {/* Main Catalog Section */}
      <Box className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Left Filter Sidebar */}
        <Box className={`md:col-span-1 ${showMobileFilter ? 'block' : 'hidden md:block'}`}>
          <Paper className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-5 sticky top-24">
            <Box className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <Box className="flex items-center gap-2">
                <SlidersHorizontal size={20} className="text-blue-600" />
                <Typography variant="h6" className="font-bold text-base">
                  Filter Catalog
                </Typography>
              </Box>
              <Button
                size="small"
                startIcon={<RotateCcw size={14} />}
                onClick={onResetFilter}
                className="text-xs font-bold text-slate-500 hover:text-blue-600"
              >
                Reset
              </Button>
            </Box>

            {/* Category Filter */}
            <Box className="space-y-2">
              <Typography variant="subtitle2" className="font-bold text-xs uppercase text-slate-400">
                Category
              </Typography>
              <Box className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <Chip
                    key={cat}
                    label={cat}
                    clickable
                    size="small"
                    color={filter.category === cat ? 'primary' : 'default'}
                    variant={filter.category === cat ? 'filled' : 'outlined'}
                    onClick={() => onFilterChange({ category: cat })}
                    className="font-semibold text-xs"
                  />
                ))}
              </Box>
            </Box>

            {/* Gender Filter */}
            <Box className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Typography variant="subtitle2" className="font-bold text-xs uppercase text-slate-400">
                Gender
              </Typography>
              <Box className="flex flex-wrap gap-1.5">
                {genders.map((gen) => (
                  <Chip
                    key={gen}
                    label={gen}
                    clickable
                    size="small"
                    color={filter.gender === gen ? 'secondary' : 'default'}
                    variant={filter.gender === gen ? 'filled' : 'outlined'}
                    onClick={() => onFilterChange({ gender: gen })}
                    className="font-semibold text-xs"
                  />
                ))}
              </Box>
            </Box>

            {/* Price Range Slider */}
            <Box className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Box className="flex justify-between items-center">
                <Typography variant="subtitle2" className="font-bold text-xs uppercase text-slate-400">
                  Max Price:
                </Typography>
                <Typography variant="subtitle2" className="font-extrabold text-blue-600">
                  ₹{filter.maxPrice.toLocaleString('en-IN')}
                </Typography>
              </Box>
              <Slider
                value={filter.maxPrice}
                min={500}
                max={5000}
                step={100}
                onChange={(_, val) => onFilterChange({ maxPrice: val as number })}
                color="primary"
              />
              <Box className="flex justify-between text-[10px] text-slate-400 font-bold">
                <span>₹500</span>
                <span>₹5,000</span>
              </Box>
            </Box>
          </Paper>
        </Box>

        {/* Right Products Grid */}
        <Box className="md:col-span-3 space-y-4">
          {/* Header Controls Bar */}
          <Box className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            <Typography variant="subtitle1" className="font-bold text-slate-800 dark:text-slate-100">
              Showing <span className="text-blue-600 font-extrabold">{products.length}</span> Products
            </Typography>

            <Box className="flex items-center gap-3">
              {/* Mobile Filter Toggle Button */}
              <Button
                variant="outlined"
                size="small"
                startIcon={<Filter size={16} />}
                onClick={() => setShowMobileFilter(!showMobileFilter)}
                className="md:hidden font-bold"
              >
                Filters
              </Button>

              {/* Sort Dropdown */}
              <Box className="flex items-center gap-2">
                <Typography variant="caption" className="font-bold text-slate-400 uppercase text-[10px] hidden sm:inline">
                  Sort By:
                </Typography>
                <FormControl size="small" className="min-w-[150px]">
                  <Select
                    value={filter.sortBy}
                    onChange={(e) => onFilterChange({ sortBy: e.target.value as any })}
                    className="text-xs font-bold rounded-xl"
                  >
                    <MenuItem value="featured" className="text-xs font-semibold">Newest & Featured</MenuItem>
                    <MenuItem value="price_asc" className="text-xs font-semibold">Price: Low to High</MenuItem>
                    <MenuItem value="price_desc" className="text-xs font-semibold">Price: High to Low</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </Box>
          </Box>

          {/* Loading Skeletons */}
          {loading ? (
            <Box className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((key) => (
                <Box key={key}>
                  <Skeleton variant="rectangular" height={280} className="rounded-2xl mb-2" />
                  <Skeleton variant="text" width="80%" height={24} />
                  <Skeleton variant="text" width="40%" height={20} />
                </Box>
              ))}
            </Box>
          ) : products.length === 0 ? (
            /* Empty State */
            <Paper className="p-12 text-center rounded-3xl border border-slate-200 dark:border-slate-800 my-8 space-y-4">
              <Search size={48} className="mx-auto text-slate-300 dark:text-slate-600" />
              <Typography variant="h6" className="font-bold text-slate-700 dark:text-slate-200">
                No matching products found
              </Typography>
              <Typography variant="body2" color="text.secondary" className="max-w-md mx-auto text-xs">
                Try adjusting your search terms, category filters, or price slider to discover available streetwear styles.
              </Typography>
              <Button
                variant="contained"
                onClick={onResetFilter}
                startIcon={<RotateCcw size={16} />}
                className="font-bold rounded-xl shadow-sm"
              >
                Reset All Filters
              </Button>
            </Paper>
          ) : (
            /* Active Products Grid */
            <Box className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <Box key={product._id}>
                  <ProductCard
                    product={product}
                    onAddToCart={onAddToCart}
                    onToggleWishlist={onToggleWishlist}
                    isWishlisted={wishlist.includes(product._id)}
                    onQuickView={onQuickView}
                  />
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </Container>
  );
};
