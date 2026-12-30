import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  taskId: { type: String, trim: true, unique: true, sparse: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['todo', 'in-progress', 'in-review', 'blocked', 'done', 'completed'], default: 'todo' },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  teamLead: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  startDate: { type: Date, default: Date.now },
  dueDate: Date,
  progress: { type: Number, min: 0, max: 100, default: 0 },
}, { timestamps: true });

export default mongoose.model('Task', taskSchema);
