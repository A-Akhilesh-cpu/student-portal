/**
 * Seed script to create a default admin user.
 * Run: node utils/seedAdmin.js
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const connectDB = require('../config/db');

const seedAdmin = async () => {
  try {
    await connectDB();

    const adminEmail = 'admin@portal.com';
    const existing = await User.findOne({ email: adminEmail });

    if (existing) {
      console.log('⚠️  Admin user already exists. Updating role to admin...');
      existing.role = 'admin';
      await existing.save();
      console.log('✅ Admin role updated successfully.');
    } else {
      await User.create({
        name: 'Admin',
        email: adminEmail,
        password: 'admin123',
        role: 'admin',
      });
      console.log('✅ Admin user created successfully!');
      console.log('   Email: admin@portal.com');
      console.log('   Password: admin123');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding admin:', error.message);
    process.exit(1);
  }
};

seedAdmin();
