import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Product from '../models/Product.js';
import { memoryStore } from '../db.js';

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer Storage Configuration for Dynamic Media Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, `product-${uniqueSuffix}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// GET /api/products - Get all products with filters and search
router.get('/', async (req, res) => {
  try {
    const { category, gender, search, minPrice, maxPrice, sort } = req.query;

    if (memoryStore.isMongoConnected) {
      let query = {};
      if (category && category !== 'All') query.category = category;
      if (gender && gender !== 'All') query.gender = gender;
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { category: { $regex: search, $options: 'i' } }
        ];
      }
      if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = Number(minPrice);
        if (maxPrice) query.price.$lte = Number(maxPrice);
      }

      let sortOptions = { createdAt: -1 };
      if (sort === 'price_asc') sortOptions = { price: 1 };
      if (sort === 'price_desc') sortOptions = { price: -1 };

      const products = await Product.find(query).sort(sortOptions);
      return res.json(products);
    } else {
      // Memory Store logic
      let products = [...memoryStore.products];

      if (category && category !== 'All') {
        products = products.filter(p => p.category.toLowerCase() === category.toString().toLowerCase());
      }
      if (gender && gender !== 'All') {
        products = products.filter(p => p.gender.toLowerCase() === gender.toString().toLowerCase());
      }
      if (search) {
        const term = search.toString().toLowerCase();
        products = products.filter(p =>
          p.name.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term) ||
          p.category.toLowerCase().includes(term)
        );
      }
      if (minPrice) products = products.filter(p => p.price >= Number(minPrice));
      if (maxPrice) products = products.filter(p => p.price <= Number(maxPrice));

      if (sort === 'price_asc') {
        products.sort((a, b) => a.price - b.price);
      } else if (sort === 'price_desc') {
        products.sort((a, b) => b.price - a.price);
      } else {
        products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }

      return res.json(products);
    }
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// GET /api/products/:id - Get single product
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (memoryStore.isMongoConnected) {
      const product = await Product.findById(id);
      if (!product) return res.status(404).json({ error: 'Product not found' });
      return res.json(product);
    } else {
      const product = memoryStore.products.find(p => p._id === id);
      if (!product) return res.status(404).json({ error: 'Product not found' });
      return res.json(product);
    }
  } catch (error) {
    res.status(500).json({ error: 'Error fetching product' });
  }
});

// POST /api/products - Create product with Multer dynamic media upload
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { name, description, price, category, gender, sizes, colors, stock, isFeatured, imageUrl } = req.body;

    let finalImageUrl = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80';
    if (req.file) {
      finalImageUrl = `/uploads/${req.file.filename}`;
    } else if (imageUrl && imageUrl.trim() !== '') {
      finalImageUrl = imageUrl.trim();
    }

    const parsedSizes = typeof sizes === 'string' ? JSON.parse(sizes) : (sizes || ['S', 'M', 'L']);
    const parsedColors = typeof colors === 'string' ? JSON.parse(colors) : (colors || ['Black', 'White']);

    const newProductData = {
      name,
      description,
      price: Number(price),
      category,
      gender: gender || 'Unisex',
      sizes: parsedSizes,
      colors: parsedColors,
      stock: Number(stock || 0),
      imageUrl: finalImageUrl,
      images: [finalImageUrl],
      isFeatured: isFeatured === 'true' || isFeatured === true,
      createdAt: new Date().toISOString()
    };

    if (memoryStore.isMongoConnected) {
      const createdProduct = await Product.create(newProductData);
      return res.status(201).json(createdProduct);
    } else {
      const createdProduct = {
        _id: 'prod_' + Date.now(),
        ...newProductData
      };
      memoryStore.products.unshift(createdProduct);
      return res.status(201).json(createdProduct);
    }
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Failed to create product', message: error.message });
  }
});

// PUT /api/products/:id - Update product
router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, category, gender, sizes, colors, stock, isFeatured, imageUrl } = req.body;

    let finalImageUrl;
    if (req.file) {
      finalImageUrl = `/uploads/${req.file.filename}`;
    } else if (imageUrl) {
      finalImageUrl = imageUrl;
    }

    const updateFields = {
      ...(name && { name }),
      ...(description && { description }),
      ...(price !== undefined && { price: Number(price) }),
      ...(category && { category }),
      ...(gender && { gender }),
      ...(sizes && { sizes: typeof sizes === 'string' ? JSON.parse(sizes) : sizes }),
      ...(colors && { colors: typeof colors === 'string' ? JSON.parse(colors) : colors }),
      ...(stock !== undefined && { stock: Number(stock) }),
      ...(isFeatured !== undefined && { isFeatured: isFeatured === 'true' || isFeatured === true }),
      ...(finalImageUrl && { imageUrl: finalImageUrl })
    };

    if (memoryStore.isMongoConnected) {
      const updatedProduct = await Product.findByIdAndUpdate(id, updateFields, { new: true });
      if (!updatedProduct) return res.status(404).json({ error: 'Product not found' });
      return res.json(updatedProduct);
    } else {
      const index = memoryStore.products.findIndex(p => p._id === id);
      if (index === -1) return res.status(404).json({ error: 'Product not found' });
      memoryStore.products[index] = { ...memoryStore.products[index], ...updateFields };
      return res.json(memoryStore.products[index]);
    }
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// PATCH /api/products/:id/stock - Quick stock update by Inventory Admin
router.patch('/:id/stock', async (req, res) => {
  try {
    const { id } = req.params;
    const { stock } = req.body;

    if (stock === undefined || isNaN(Number(stock))) {
      return res.status(400).json({ error: 'Invalid stock value' });
    }

    if (memoryStore.isMongoConnected) {
      const updatedProduct = await Product.findByIdAndUpdate(id, { stock: Number(stock) }, { new: true });
      return res.json(updatedProduct);
    } else {
      const product = memoryStore.products.find(p => p._id === id);
      if (!product) return res.status(404).json({ error: 'Product not found' });
      product.stock = Number(stock);
      return res.json(product);
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to update stock' });
  }
});

// DELETE /api/products/:id - Delete product
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (memoryStore.isMongoConnected) {
      await Product.findByIdAndDelete(id);
      return res.json({ message: 'Product deleted successfully', id });
    } else {
      memoryStore.products = memoryStore.products.filter(p => p._id !== id);
      return res.json({ message: 'Product deleted successfully', id });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

export default router;
