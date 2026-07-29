import express from 'express';
import { PRESET_USERS, memoryStore } from '../db.js';

const router = express.Router();

// POST /api/auth/login - Role-based login
router.post('/login', async (req, res) => {
  try {
    const { username, password, loginType, mobile, otp } = req.body;

    // Mobile OTP simulation for customer
    if (loginType === 'otp') {
      if (!mobile || !otp) {
        return res.status(400).json({ error: 'Mobile number and OTP are required' });
      }
      if (otp !== '1234' && otp !== '123456') {
        return res.status(400).json({ error: 'Invalid OTP code. Enter 1234 to verify.' });
      }

      const customerUser = {
        _id: 'u_customer_mobile',
        username: mobile,
        email: `${mobile.replace(/[^0-9]/g, '')}@customer.com`,
        mobile,
        role: 'customer',
        roleTitle: 'Customer',
        accessLevel: 'Shopping & User Profile'
      };

      return res.json({
        message: 'Login successful via OTP',
        user: customerUser,
        token: 'mock-jwt-customer-otp-token'
      });
    }

    // Username & password lookup
    const foundUser = PRESET_USERS.find(
      u => (u.username.toLowerCase() === (username || '').toLowerCase() || u.email.toLowerCase() === (username || '').toLowerCase())
    );

    if (!foundUser) {
      return res.status(401).json({ error: 'Invalid username/email or password' });
    }

    if (foundUser.password !== password) {
      return res.status(401).json({ error: 'Incorrect password' });
    }

    // Return user without password
    const { password: _, ...userWithoutPassword } = foundUser;

    return res.json({
      message: 'Login successful',
      user: userWithoutPassword,
      token: `mock-jwt-${userWithoutPassword.role}-token`
    });
  } catch (error) {
    res.status(500).json({ error: 'Authentication failed' });
  }
});

// GET /api/auth/users - Super admin get user list
router.get('/users', (req, res) => {
  const safeUsers = PRESET_USERS.map(({ password, ...rest }) => rest);
  res.json(safeUsers);
});

export default router;
