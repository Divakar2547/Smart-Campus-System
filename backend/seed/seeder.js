const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected...');
};

const seedAdmin = async () => {
  try {
    await connectDB();

    const existing = await User.findOne({ role: 'admin' });
    if (existing) {
      console.log('Admin user already exists:', existing.email);
      process.exit(0);
    }

    const admin = await User.create({
      name: 'Admin',
      email: 'admin@smartcampus.edu',
      password: 'Admin@123',
      role: 'admin',
      phone: '9000000001',
    });

    console.log('✅ Admin user created!');
    console.log('Email   :', admin.email);
    console.log('Password: Admin@123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
};

seedAdmin();
