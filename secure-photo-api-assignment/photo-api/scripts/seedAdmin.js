import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const username = process.env.ADMIN_USERNAME;
    const email = process.env.ADMIN_EMAIL?.toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    if (!username || !email || !password) throw new Error('ADMIN_USERNAME, ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env.');
    if (await User.findOne({ email })) { console.log('An account with that email already exists. No changes made.'); return; }
    const user = await User.create({ username, email, password: await bcrypt.hash(password, 12), role: 'admin' });
    console.log(`Administrator created: ${user.email}`);
  } catch (e) { console.error('Admin seed failed:', e.message); process.exitCode = 1; }
  finally { await mongoose.disconnect(); }
};
run();
