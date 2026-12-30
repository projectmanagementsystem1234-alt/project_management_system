import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  employeeId: { type: String, trim: true, unique: true, sparse: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, required: true, default: 'employee', lowercase: true, trim: true },
  title: { type: String, trim: true, default: '' },
  profilePhoto: { type: String, trim: true, default: '' },
  phone: { type: String, trim: true, default: '' },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null },
  reportingManager: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  joiningDate: { type: Date, default: null },
  employmentStatus: { type: String, enum: ['active', 'inactive', 'deactivated'], default: 'active', lowercase: true, trim: true },
  active: { type: Boolean, default: true, index: true },
  mustChangePassword: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
