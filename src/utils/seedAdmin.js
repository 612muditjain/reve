const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('../config/db');
const Admin = require('../models/Admin.model');

async function seedAdmin() {
  await connectDB();

  const email = process.env.INITIAL_ADMIN_EMAIL || 'admin@yumantra.com';
  const password = process.env.INITIAL_ADMIN_PASSWORD || 'Admin@123456';
  const name = process.env.INITIAL_ADMIN_NAME || 'Super Admin';

  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log(`Admin with email ${email} already exists.`);
    process.exit(0);
  }

  const admin = await Admin.create({
    name,
    email,
    password,
  });

  console.log('✅ Initial superadmin created:');
  console.log(`   Email: ${email}`);
  console.log(`   Password: ${password}`);
  console.log(`   ⚠️  CHANGE THIS PASSWORD IMMEDIATELY AFTER LOGIN`);
  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});