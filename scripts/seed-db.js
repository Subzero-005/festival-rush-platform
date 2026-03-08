#!/usr/bin/env node
/**
 * Festival Rush - Database Seed Script
 * Seeds the database with sample products, users, and orders.
 * Usage: node scripts/seed-db.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// We need to require models after setting up connections
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/festival_rush';

const sampleProducts = [
  {
    name: 'Premium Wireless Headphones',
    description: 'High-quality noise-cancelling wireless headphones with 30-hour battery life and premium sound quality.',
    price: 299.99,
    discountPrice: 199.99,
    category: 'Electronics',
    stock: 150,
    images: [{ url: 'https://via.placeholder.com/400x400?text=Headphones', alt: 'Headphones' }],
    ratings: { average: 4.5, count: 128 },
    brand: 'SoundMax',
    tags: ['wireless', 'noise-cancelling', 'premium'],
    isFeatured: true,
    isActive: true,
  },
  {
    name: 'Smart Watch Series X',
    description: 'Advanced smartwatch with health monitoring, GPS, and 7-day battery life. Water resistant up to 50m.',
    price: 399.99,
    discountPrice: 299.99,
    category: 'Electronics',
    stock: 80,
    images: [{ url: 'https://via.placeholder.com/400x400?text=SmartWatch', alt: 'Smart Watch' }],
    ratings: { average: 4.3, count: 95 },
    brand: 'TechTime',
    tags: ['smartwatch', 'fitness', 'GPS'],
    isFeatured: true,
    isActive: true,
  },
  {
    name: 'Festival Edition Kurta Set',
    description: 'Beautiful embroidered kurta set perfect for festival season celebrations. Available in multiple colors.',
    price: 89.99,
    discountPrice: 59.99,
    category: 'Clothing',
    stock: 200,
    images: [{ url: 'https://via.placeholder.com/400x400?text=Kurta+Set', alt: 'Kurta Set' }],
    ratings: { average: 4.7, count: 312 },
    brand: 'FestiveWear',
    tags: ['festive', 'traditional', 'ethnic'],
    isFeatured: true,
    isActive: true,
  },
  {
    name: 'Running Sneakers Pro',
    description: 'Lightweight and breathable running shoes with advanced cushioning technology. Ideal for daily runs.',
    price: 129.99,
    discountPrice: 89.99,
    category: 'Footwear',
    stock: 120,
    images: [{ url: 'https://via.placeholder.com/400x400?text=Sneakers', alt: 'Sneakers' }],
    ratings: { average: 4.2, count: 87 },
    brand: 'SpeedStep',
    tags: ['running', 'sports', 'comfortable'],
    isFeatured: false,
    isActive: true,
  },
  {
    name: 'Smart Home LED Strip Lights',
    description: '5-meter RGB LED strip lights, app-controlled with 16 million color options and music sync mode.',
    price: 34.99,
    discountPrice: 24.99,
    category: 'Home & Kitchen',
    stock: 300,
    images: [{ url: 'https://via.placeholder.com/400x400?text=LED+Lights', alt: 'LED Lights' }],
    ratings: { average: 4.4, count: 256 },
    brand: 'GlowSmart',
    tags: ['smart-home', 'lighting', 'LED', 'RGB'],
    isFeatured: true,
    isActive: true,
  },
  {
    name: 'Instant Pot 8-Quart Pressure Cooker',
    description: '9-in-1 multi-use programmable pressure cooker, slow cooker, rice cooker, and steamer.',
    price: 159.99,
    discountPrice: 109.99,
    category: 'Home & Kitchen',
    stock: 60,
    images: [{ url: 'https://via.placeholder.com/400x400?text=Instant+Pot', alt: 'Instant Pot' }],
    ratings: { average: 4.8, count: 543 },
    brand: 'InstantCook',
    tags: ['cooking', 'pressure-cooker', 'kitchen'],
    isFeatured: false,
    isActive: true,
  },
  {
    name: 'JavaScript: The Good Parts',
    description: 'Essential book for every JavaScript developer. Covers the most reliable features of JavaScript.',
    price: 34.99,
    category: 'Books',
    stock: 500,
    images: [{ url: 'https://via.placeholder.com/400x400?text=JS+Book', alt: 'JavaScript Book' }],
    ratings: { average: 4.6, count: 1204 },
    brand: "O'Reilly Media",
    tags: ['programming', 'javascript', 'web-development'],
    isFeatured: false,
    isActive: true,
  },
  {
    name: 'Professional Yoga Mat',
    description: 'Extra thick 6mm non-slip yoga mat with alignment lines. Includes carrying strap.',
    price: 49.99,
    discountPrice: 35.99,
    category: 'Sports',
    stock: 180,
    images: [{ url: 'https://via.placeholder.com/400x400?text=Yoga+Mat', alt: 'Yoga Mat' }],
    ratings: { average: 4.5, count: 189 },
    brand: 'ZenFit',
    tags: ['yoga', 'fitness', 'sports'],
    isFeatured: false,
    isActive: true,
  },
  {
    name: 'Gaming Mechanical Keyboard RGB',
    description: 'Compact TKL mechanical keyboard with Cherry MX switches, per-key RGB lighting, and USB passthrough.',
    price: 149.99,
    discountPrice: 119.99,
    category: 'Electronics',
    stock: 75,
    images: [{ url: 'https://via.placeholder.com/400x400?text=Keyboard', alt: 'Keyboard' }],
    ratings: { average: 4.4, count: 167 },
    brand: 'GameKeys',
    tags: ['gaming', 'mechanical-keyboard', 'RGB'],
    isFeatured: true,
    isActive: true,
  },
  {
    name: 'Premium Face Serum Kit',
    description: 'Complete anti-aging skincare kit with Vitamin C serum, retinol, and hyaluronic acid. Festival season glow!',
    price: 79.99,
    discountPrice: 54.99,
    category: 'Beauty',
    stock: 200,
    images: [{ url: 'https://via.placeholder.com/400x400?text=Serum+Kit', alt: 'Face Serum' }],
    ratings: { average: 4.6, count: 432 },
    brand: 'GlowLab',
    tags: ['skincare', 'beauty', 'anti-aging'],
    isFeatured: true,
    isActive: true,
  },
  {
    name: 'Organic Festival Snack Box',
    description: 'Curated festival snack box with 12 premium organic items including nuts, dried fruits, and chocolates.',
    price: 44.99,
    discountPrice: 34.99,
    category: 'Grocery',
    stock: 100,
    images: [{ url: 'https://via.placeholder.com/400x400?text=Snack+Box', alt: 'Snack Box' }],
    ratings: { average: 4.3, count: 78 },
    brand: 'OrganicFest',
    tags: ['organic', 'snacks', 'festival', 'healthy'],
    isFeatured: false,
    isActive: true,
  },
  {
    name: 'Kids LEGO Builder Set - Festival Edition',
    description: '500-piece LEGO set with festive-themed builds. Suitable for ages 7+. Great festival gift!',
    price: 59.99,
    discountPrice: 44.99,
    category: 'Toys',
    stock: 150,
    images: [{ url: 'https://via.placeholder.com/400x400?text=LEGO+Set', alt: 'LEGO Set' }],
    ratings: { average: 4.8, count: 234 },
    brand: 'BrickFun',
    tags: ['kids', 'toys', 'LEGO', 'building'],
    isFeatured: false,
    isActive: true,
  },
];

const seedDatabase = async () => {
  try {
    console.log('🌱 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB.');

    // Import the Product model
    const Product = require('../backend/src/models/Product');

    // Clear existing products
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing products.');

    // Insert sample products
    const inserted = await Product.insertMany(sampleProducts);
    console.log(`✅ Inserted ${inserted.length} sample products.`);

    // Display inserted product names
    inserted.forEach((p) => console.log(`   - ${p.name} (${p.category})`));

    console.log('\n🎉 Database seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
