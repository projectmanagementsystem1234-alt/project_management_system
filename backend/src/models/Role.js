import mongoose from 'mongoose';

const roleSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 60 },
  label: { type: String, trim: true, default: '' },
  permissions: [{ type: String, trim: true }],
  system: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Role', roleSchema);
