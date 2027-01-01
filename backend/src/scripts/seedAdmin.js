import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDatabase } from '../config/database.js';
import Role from '../models/Role.js';
import User from '../models/User.js';

const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';
if (!email || password.length < 12) {
  console.error('Set ADMIN_EMAIL and an ADMIN_PASSWORD with at least 12 characters in backend/.env before seeding.');
  process.exit(1);
}

try {
  await connectDatabase();
  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await User.findOneAndUpdate({ email }, { $set: { name: process.env.ADMIN_NAME || 'ManageFlow Admin', email, passwordHash, role: 'admin', active: true, mustChangePassword: false } }, { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true });
  await Role.updateOne({ name: 'admin' }, { $set: { label: 'Administrator', permissions: ['*'], system: true } }, { upsert: true });
  await Role.updateOne({ name: 'manager' }, { $setOnInsert: { label: 'Manager', permissions: ['projects.read', 'tasks.manage'], system: true } }, { upsert: true });
  await Role.updateOne({ name: 'employee' }, { $setOnInsert: { label: 'Employee', permissions: ['projects.read', 'tasks.read'], system: true } }, { upsert: true });
  await Role.updateOne({ name: 'super-admin' }, { $setOnInsert: { label: 'Super Admin', permissions: ['*'], system: true } }, { upsert: true });
  await Role.updateOne({ name: 'team-lead' }, { $setOnInsert: { label: 'Team Lead', permissions: ['dashboard.view', 'projects.view', 'projects.create', 'projects.edit', 'tasks.view', 'tasks.create', 'tasks.edit', 'employees.view', 'reports.view', 'notifications.view'], system: true } }, { upsert: true });
  console.log(`Admin account ready: ${admin.email}`);
  await (await import('mongoose')).default.disconnect();
} catch (error) {
  console.error('Could not seed admin:', error);
  process.exitCode = 1;
}
