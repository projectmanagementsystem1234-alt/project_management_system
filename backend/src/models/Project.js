import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  code: { type: String, trim: true, default: '' },
  description: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['planning', 'in-progress', 'on-track', 'at-risk', 'completed', 'paused'], default: 'planning' },
  progress: { type: Number, min: 0, max: 100, default: 0 },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null },
  team: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  startDate: Date,
  dueDate: Date,
}, { timestamps: true });

export default mongoose.model('Project', projectSchema);
