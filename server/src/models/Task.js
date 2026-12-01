import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

export const STATUSES = ['backlog', 'in_progress', 'in_review', 'blocked', 'done'];
export const PRIORITIES = ['low', 'medium', 'high', 'urgent'];
const PRIORITY_RANK = { low: 1, medium: 2, high: 3, urgent: 4 };

const taskSchema = new mongoose.Schema(
  {
    project: { type: ObjectId, ref: 'Project', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    priority: { type: String, enum: PRIORITIES, default: 'medium' },
    
    
    priorityRank: { type: Number },
    status: { type: String, enum: STATUSES, default: 'backlog' },
    
    blockedFrom: { type: String, enum: ['in_progress', 'in_review', null], default: null },
    
    completedAt: { type: Date, default: null },
    dueDate: { type: Date, default: null },
    
    blockedBy: [{ type: ObjectId, ref: 'Task' }],
    
    assignees: [{ type: ObjectId, ref: 'User' }],
    createdBy: { type: ObjectId, ref: 'User' },
    
    
    alertDismissedBy: [{ type: ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

taskSchema.index({ project: 1, status: 1 });
taskSchema.index({ assignees: 1 });
taskSchema.index({ dueDate: 1 });
taskSchema.index({ completedAt: 1 });

taskSchema.pre('validate', function () {
  this.priorityRank = PRIORITY_RANK[this.priority];
});

export default mongoose.model('Task', taskSchema);
