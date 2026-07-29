import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { connectDB, memoryStore } from './backend/db.js';
import productRoutes from './backend/routes/productRoutes.js';
import orderRoutes from './backend/routes/orderRoutes.js';
import authRoutes from './backend/routes/authRoutes.js';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize DB Connection (MongoDB or Memory Fallback)
  await connectDB();

  // Middlewares
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
    } else {
      next();
    }
  });
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Static files for dynamic uploads via Multer
  const uploadsDir = path.join(process.cwd(), 'uploads');
  app.use('/uploads', express.static(uploadsDir));

  // Backend API Routes
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/auth', authRoutes);

  // Admin Overview Stats API
  app.get('/api/stats', async (req, res) => {
    try {
      let products = memoryStore.products;
      let orders = memoryStore.orders;

      const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
      const totalOrders = orders.length;
      const totalProducts = products.length;
      const lowStockCount = products.filter(p => p.stock <= 10).length;

      const salesByCategory = products.reduce((acc, p) => {
        acc[p.category] = (acc[p.category] || 0) + 1;
        return acc;
      }, {});

      res.json({
        totalRevenue,
        totalOrders,
        totalProducts,
        lowStockCount,
        salesByCategory,
        recentOrders: orders.slice(0, 5),
        lowStockItems: products.filter(p => p.stock <= 10)
      });
    } catch (err) {
      res.status(500).json({ error: 'Failed to calculate stats' });
    }
  });

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      mongoConnected: memoryStore.isMongoConnected,
      timestamp: new Date().toISOString()
    });
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 E-Commerce Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
