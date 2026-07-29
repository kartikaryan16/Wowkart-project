import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';
import Order from './models/Order.js';
import User from './models/User.js';
import { INITIAL_PRODUCTS, INITIAL_ORDERS, PRESET_USERS } from './db.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wowkart';

async function seedDatabase() {
  try {
    console.log('🔌 Connecting to MongoDB database...');
    console.log(`📍 Connection URI: ${MONGO_URI.replace(/:([^@]+)@/, ':****@')}`);
    
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected successfully to MongoDB!');

    // 1. Clear existing collections
    console.log('🧹 Cleaning existing products, orders, and users...');
    await Product.deleteMany({});
    await Order.deleteMany({});
    await User.deleteMany({});

    // 2. Prepare & Seed Products
    console.log('👕 Seeding Wowkart products...');
    const productsToInsert = INITIAL_PRODUCTS.map(({ _id, ...rest }) => rest);
    const createdProducts = await Product.insertMany(productsToInsert);
    console.log(`✅ Successfully seeded ${createdProducts.length} Wowkart clothing products:`);
    createdProducts.forEach((p, idx) => {
      console.log(`   ${idx + 1}. [${p.category}] ${p.name} - ₹${p.price} (Stock: ${p.stock})`);
    });

    // 3. Prepare & Seed Users
    console.log('👥 Seeding preset users & administrative roles...');
    const usersToInsert = PRESET_USERS.map(({ _id, ...rest }) => rest);
    const createdUsers = await User.insertMany(usersToInsert);
    console.log(`✅ Successfully seeded ${createdUsers.length} system users.`);

    // 4. Prepare & Seed Sample Orders
    console.log('📦 Seeding sample orders...');
    const ordersToInsert = INITIAL_ORDERS.map(({ _id, ...rest }) => rest);
    const createdOrders = await Order.insertMany(ordersToInsert);
    console.log(`✅ Successfully seeded ${createdOrders.length} sample orders.`);

    console.log('\n🎉 Wowkart database seeding completed successfully!');
    console.log('====================================================');
    console.log('🛍️ Catalog Items Seeded:');
    console.log('  • Men\'s Urban Oversized Graphic Tee (₹999)');
    console.log('  • Women\'s High-Rise Distressed Denim Jeans (₹1,899)');
    console.log('  • Unisex Premium Fleece Zip Hoodie (₹2,199)');
    console.log('  • Men\'s Casual Checked Flannel Shirt (₹1,499)');
    console.log('  • Women\'s Elegance Floral Midi Dress (₹2,499)');
    console.log('====================================================\n');

  } catch (error) {
    console.error('❌ Error connecting to MongoDB during database seeding:');
    console.error(`   ${error.message}`);
    console.log('\n💡 Tip: To seed a remote MongoDB instance (e.g. MongoDB Atlas):');
    console.log('   1. Add MONGO_URI to your .env file:');
    console.log('      MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/wowkart');
    console.log('   2. Run `npm run seed` again.');
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('🔒 MongoDB connection closed.');
  }
}

seedDatabase();
