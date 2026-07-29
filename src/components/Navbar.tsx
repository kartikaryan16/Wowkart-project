import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Badge,
  Box,
  Container,
  InputBase,
  Chip,
  Tooltip,
  Menu,
  MenuItem,
  Avatar,
  Divider,
  useTheme
} from '@mui/material';
import {
  ShoppingBag,
  ShoppingCart,
  Search,
  User as UserIcon,
  Moon,
  Sun,
  Heart,
  Store,
  Shield,
  Boxes,
  Headset,
  UserCheck
} from 'lucide-react';
import { User, FilterState } from '../types';

interface NavbarProps {
  currentUser: User;
  onOpenRoleModal: () => void;
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  filter: FilterState;
  onFilterChange: (newFilter: Partial<FilterState>) => void;
  activeView: 'shop' | 'admin' | 'orders' | 'checkout';
  onViewChange: (view: 'shop' | 'admin' | 'orders' | 'checkout') => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onOpenRoleModal,
  cartCount,
  wishlistCount,
  onOpenCart,
  filter,
  onFilterChange,
  activeView,
  onViewChange,
  darkMode,
  onToggleDarkMode
}) => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'super_admin':
        return <Shield size={16} className="text-amber-500" />;
      case 'inventory_admin':
        return <Boxes size={16} className="text-emerald-500" />;
      case 'support_exec':
        return <Headset size={16} className="text-sky-500" />;
      default:
        return <UserCheck size={16} className="text-indigo-500" />;
    }
  };

  const categories = ['All', 'T-Shirts', 'Jeans', 'Hoodies', 'Shirts', 'Dresses', 'Footwear'];

  return (
    <AppBar position="sticky" color="default" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
      <Container maxWidth="xl">
        <Toolbar disableGutters className="flex flex-wrap items-center justify-between py-2 gap-3">
          
          {/* Logo Branding */}
          <Box className="flex items-center gap-2 cursor-pointer" onClick={() => onViewChange('shop')}>
            <Box className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md">
              <ShoppingBag size={22} className="text-white" />
            </Box>
            <Box>
              <Typography variant="h6" className="font-extrabold tracking-tight leading-none text-slate-900 dark:text-white">
                WOWKART<span className="text-blue-600 font-extrabold">.</span>
              </Typography>
              <Typography variant="caption" color="text.secondary" className="text-[10px] tracking-wider uppercase block font-semibold">
                Online Store
              </Typography>
            </Box>
          </Box>

          {/* Search Input */}
          <Box className="flex-1 max-w-md mx-2">
            <Box className="relative flex items-center bg-slate-100 dark:bg-slate-800 rounded-full px-4 py-1.5 border border-slate-200 dark:border-slate-700">
              <Search size={18} className="text-slate-400 mr-2" />
              <InputBase
                placeholder="Search products, categories, styles..."
                value={filter.search}
                onChange={(e) => onFilterChange({ search: e.target.value })}
                className="w-full text-sm"
                inputProps={{ 'aria-label': 'search products' }}
              />
            </Box>
          </Box>

          {/* Right Action Icons & Role Switcher */}
          <Box className="flex items-center gap-2">
            
            {/* View Switcher: Shop / Admin Dashboard */}
            <Button
              variant={activeView === 'shop' ? 'contained' : 'outlined'}
              size="small"
              startIcon={<Store size={18} />}
              onClick={() => onViewChange('shop')}
              color={activeView === 'shop' ? 'primary' : 'inherit'}
              className="hidden sm:inline-flex"
            >
              Shop
            </Button>

            {currentUser.role !== 'customer' && (
              <Button
                variant={activeView === 'admin' ? 'contained' : 'outlined'}
                size="small"
                startIcon={<Shield size={18} />}
                onClick={() => onViewChange('admin')}
                color="secondary"
              >
                Admin Panel
              </Button>
            )}

            {/* Dark Mode Toggle */}
            <Tooltip title="Toggle Dark Mode">
              <IconButton onClick={onToggleDarkMode} color="inherit" size="small">
                {darkMode ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} />}
              </IconButton>
            </Tooltip>

            {/* Wishlist Icon */}
            <Tooltip title="Saved Wishlist">
              <IconButton color="inherit" size="small" onClick={() => onViewChange('shop')}>
                <Badge badgeContent={wishlistCount} color="error">
                  <Heart size={20} />
                </Badge>
              </IconButton>
            </Tooltip>

            {/* Cart Trigger */}
            <Tooltip title="Shopping Cart">
              <IconButton onClick={onOpenCart} color="primary" size="small" className="bg-blue-50 dark:bg-slate-800">
                <Badge badgeContent={cartCount} color="primary">
                  <ShoppingCart size={20} />
                </Badge>
              </IconButton>
            </Tooltip>

            {/* Current Active Role Switcher Chip */}
            <Tooltip title="Click to Switch User Role / Credentials">
              <Chip
                icon={getRoleIcon(currentUser.role)}
                label={currentUser.roleTitle}
                onClick={onOpenRoleModal}
                color={currentUser.role === 'super_admin' ? 'warning' : currentUser.role === 'customer' ? 'default' : 'secondary'}
                variant="outlined"
                className="font-medium text-xs cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
              />
            </Tooltip>

            {/* User Avatar Menu */}
            <IconButton onClick={handleMenuOpen} size="small">
              <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.main', fontSize: 14 }} className="font-bold">
                {currentUser.username.substring(0, 2).toUpperCase()}
              </Avatar>
            </IconButton>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              slotProps={{
                paper: {
                  elevation: 3,
                  sx: { borderRadius: 3, minWidth: 220, mt: 1 }
                }
              }}
            >
              <Box className="px-4 py-2">
                <Typography variant="subtitle2" className="font-bold">
                  {currentUser.username}
                </Typography>
                <Typography variant="caption" color="text.secondary" className="block">
                  {currentUser.email}
                </Typography>
                <Typography variant="caption" className="text-blue-600 font-semibold block mt-0.5">
                  {currentUser.accessLevel}
                </Typography>
              </Box>
              <Divider />
              <MenuItem onClick={() => { handleMenuClose(); onViewChange('orders'); }}>
                <UserIcon size={16} className="mr-2" />
                My Orders & Profile
              </MenuItem>
              {currentUser.role !== 'customer' && (
                <MenuItem onClick={() => { handleMenuClose(); onViewChange('admin'); }}>
                  <Shield size={16} className="mr-2 text-indigo-600" />
                  Admin Dashboard
                </MenuItem>
              )}
              <Divider />
              <MenuItem onClick={() => { handleMenuClose(); onOpenRoleModal(); }}>
                <Shield size={16} className="mr-2 text-amber-600" />
                Switch Account / Role
              </MenuItem>
            </Menu>

          </Box>
        </Toolbar>

        {/* Category Pills Navigation Bar */}
        <Box className="flex items-center gap-2 py-2 overflow-x-auto border-t border-slate-100 dark:border-slate-800 scrollbar-none">
          <Typography variant="caption" className="text-slate-400 font-bold uppercase text-[10px] pr-2 tracking-wider">
            Categories:
          </Typography>
          {categories.map((cat) => (
            <Chip
              key={cat}
              label={cat}
              clickable
              size="small"
              color={filter.category === cat ? 'primary' : 'default'}
              variant={filter.category === cat ? 'filled' : 'outlined'}
              onClick={() => onFilterChange({ category: cat })}
              className="text-xs font-semibold px-1"
            />
          ))}
          
          <Divider orientation="vertical" flexItem className="mx-2" />
          
          {/* Gender Filter Pills */}
          {['All', 'Men', 'Women', 'Unisex'].map((gen) => (
            <Chip
              key={gen}
              label={gen}
              clickable
              size="small"
              color={filter.gender === gen ? 'secondary' : 'default'}
              variant={filter.gender === gen ? 'filled' : 'outlined'}
              onClick={() => onFilterChange({ gender: gen })}
              className="text-xs px-1"
            />
          ))}
        </Box>

      </Container>
    </AppBar>
  );
};
