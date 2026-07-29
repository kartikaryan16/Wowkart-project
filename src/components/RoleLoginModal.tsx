import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
  Tabs,
  Tab,
  Alert,
  Divider,
  CircularProgress
} from '@mui/material';
import { Shield, Boxes, Headset, UserCheck, Smartphone, Lock, Key } from 'lucide-react';
import { User, UserRole } from '../types';

interface RoleLoginModalProps {
  open: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  currentUser: User;
}

export const RoleLoginModal: React.FC<RoleLoginModalProps> = ({
  open,
  onClose,
  onLoginSuccess,
  currentUser
}) => {
  const [tabIndex, setTabIndex] = useState(0); // 0: Quick Role Switcher, 1: Username & Password, 2: Mobile OTP
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [mobileInput, setMobileInput] = useState('');
  const [otpInput, setOtpInput] = useState('1234');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const rolePresets = [
    {
      role: 'super_admin' as UserRole,
      title: 'Super Admin',
      username: 'kingadmin',
      password: 'king123',
      accessLevel: 'Full System Control (100%)',
      color: 'warning' as const,
      icon: <Shield size={24} className="text-amber-500" />,
      description: 'Full administrative override: Manage all products, stock, orders, customer queries & system roles.'
    },
    {
      role: 'inventory_admin' as UserRole,
      title: 'Inventory Admin',
      username: 'inventoryuser',
      password: 'inventory123',
      accessLevel: 'Products & Stock Control',
      color: 'secondary' as const,
      icon: <Boxes size={24} className="text-emerald-500" />,
      description: 'Manage products, dynamic Multer media uploads, stock adjustments, categories, prices, and sizes.'
    },
    {
      role: 'support_exec' as UserRole,
      title: 'Support Executive',
      username: 'supportuser',
      password: 'support123',
      accessLevel: 'Orders & Customer Queries',
      color: 'info' as const,
      icon: <Headset size={24} className="text-sky-500" />,
      description: 'Manage orders pipeline, update shipping statuses, process cancellations & write customer notes.'
    },
    {
      role: 'customer' as UserRole,
      title: 'Customer',
      username: 'custmeruser',
      password: 'customer123',
      accessLevel: 'Shopping & User Profile',
      color: 'primary' as const,
      icon: <UserCheck size={24} className="text-indigo-500" />,
      description: 'Browse catalog, select sizes/colors, add to cart, checkout orders, and track active deliveries.'
    }
  ];

  const handleQuickLogin = async (preset: typeof rolePresets[0]) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: preset.username, password: preset.password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');

      onLoginSuccess(data.user);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usernameInput, password: passwordInput })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid credentials');

      onLoginSuccess(data.user);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication error');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loginType: 'otp', mobile: mobileInput || '+91 98765 43210', otp: otpInput })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'OTP verification failed');

      onLoginSuccess(data.user);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid OTP code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth slotProps={{ paper: { sx: { borderRadius: 4 } } }}>
      <DialogTitle className="border-b border-slate-100 dark:border-slate-800 pb-3">
        <Box className="flex items-center justify-between">
          <Box>
            <Typography variant="h6" className="font-extrabold flex items-center gap-2">
              <Key className="text-blue-600" size={22} />
              Role Authentication & Access Control
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Select or test role access levels (Super Admin, Inventory Admin, Support Exec, Customer)
            </Typography>
          </Box>
          <Chip
            label={`Current: ${currentUser.roleTitle}`}
            color="primary"
            variant="outlined"
            size="small"
            className="font-bold text-xs"
          />
        </Box>
      </DialogTitle>

      <DialogContent className="py-4">
        <Tabs
          value={tabIndex}
          onChange={(_, val) => setTabIndex(val)}
          variant="fullWidth"
          className="mb-4 border-b border-slate-200 dark:border-slate-700"
        >
          <Tab label="1-Click Role Switcher" className="font-bold text-xs" />
          <Tab label="Username & Password" className="font-bold text-xs" />
          <Tab label="Mobile OTP Login" className="font-bold text-xs" />
        </Tabs>

        {errorMsg && (
          <Alert severity="error" className="mb-4 rounded-xl font-medium" onClose={() => setErrorMsg('')}>
            {errorMsg}
          </Alert>
        )}

        {/* Tab 0: 1-Click Preset Roles */}
        {tabIndex === 0 && (
          <Box className="grid grid-cols-1 md:grid-cols-2 gap-3 my-2">
            {rolePresets.map((preset) => (
              <Card
                key={preset.role}
                className={`transition-all duration-200 cursor-pointer border hover:border-blue-500 hover:shadow-md ${
                  currentUser.role === preset.role ? 'border-2 border-blue-600 bg-blue-50/30 dark:bg-blue-950/20' : 'border-slate-200 dark:border-slate-800'
                }`}
                onClick={() => handleQuickLogin(preset)}
              >
                <CardContent className="p-4">
                  <Box className="flex items-start justify-between gap-2 mb-2">
                    <Box className="flex items-center gap-2">
                      {preset.icon}
                      <Typography variant="subtitle1" className="font-bold">
                        {preset.title}
                      </Typography>
                    </Box>
                    <Chip label={preset.accessLevel} color={preset.color} size="small" className="text-[10px] font-bold" />
                  </Box>

                  <Typography variant="body2" color="text.secondary" className="text-xs mb-3">
                    {preset.description}
                  </Typography>

                  <Box className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-slate-500">
                    <span>User: <strong>{preset.username}</strong></span>
                    <span>Pass: <strong>{preset.password}</strong></span>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}

        {/* Tab 1: Username & Password Manual Form */}
        {tabIndex === 1 && (
          <form onSubmit={handleManualSubmit} className="space-y-4 max-w-md mx-auto py-4">
            <TextField
              label="Username or Email"
              fullWidth
              required
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              placeholder="e.g. kingadmin, inventoryuser, supportuser, custmeruser"
            />
            <TextField
              label="Password"
              type="password"
              fullWidth
              required
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="e.g. king123, inventory123, support123, customer123"
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={loading}
              className="font-bold py-3 mt-2"
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Login to Account'}
            </Button>
          </form>
        )}

        {/* Tab 2: Customer Mobile OTP Login */}
        {tabIndex === 2 && (
          <form onSubmit={handleOtpSubmit} className="space-y-4 max-w-md mx-auto py-4">
            <Typography variant="body2" color="text.secondary" className="text-center text-xs">
              Fast Mobile Verification for Shopping & Order Management
            </Typography>
            <TextField
              label="Mobile Number"
              fullWidth
              required
              value={mobileInput}
              onChange={(e) => setMobileInput(e.target.value)}
              placeholder="+91 98765 43210"
              slotProps={{ input: { startAdornment: <Smartphone size={18} className="text-slate-400 mr-2" /> } }}
            />
            <TextField
              label="Enter 4-Digit OTP Code"
              fullWidth
              required
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              placeholder="1234"
              helperText="Test OTP code is set to: 1234"
              slotProps={{ input: { startAdornment: <Lock size={18} className="text-slate-400 mr-2" /> } }}
            />
            <Button
              type="submit"
              variant="contained"
              color="secondary"
              fullWidth
              size="large"
              disabled={loading}
              className="font-bold py-3 mt-2"
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Verify OTP & Shop'}
            </Button>
          </form>
        )}
      </DialogContent>

      <DialogActions className="px-6 pb-4">
        <Button onClick={onClose} color="inherit" className="font-bold">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};
