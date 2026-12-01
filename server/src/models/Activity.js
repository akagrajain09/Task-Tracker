import mongoose from 'mongoose';

const { ObjectId, Mixed } = mongoose.Schema.Types;

export const ACTIVITY_TYPES = ['created', 'field_change', 'assigned', 'unassigned', 'comment'];


const activitySchema = new mongoose.Schema(
  {
    task: { type: ObjectId, ref: 'Task', required: true },
    project: { type: ObjectId, ref: 'Project', required: true },
    actor: { type: ObjectId, ref: 'User', required: true }, 
    type: { type: String, enum: ACTIVITY_TYPES, required: true },
    field: String, 
    from: Mixed, 
    to: Mixed, 
    user: { type: ObjectId, ref: 'User' }, 
    text: String, 
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

activitySchema.index({ task: 1, createdAt: 1 });



function appendOnly() {
  throw new Error('Task history is append-only and cannot be changed');
}
activitySchema.pre('save', function () {
  if (!this.isNew) appendOnly();
});
for (const op of [
  'updateOne',
  'updateMany',
  'replaceOne',
  'findOneAndUpdate',
  'findOneAndReplace',
  'findOneAndDelete',
  'deleteOne',
  'deleteMany',
]) {
  activitySchema.pre(op, appendOnly);
}

export default mongoose.model('Activity', activitySchema);
