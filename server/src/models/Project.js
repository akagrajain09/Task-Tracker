import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const projectSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z][A-Z0-9]{1,9}$/, 'Key must be 2-10 letters/digits, starting with a letter'],
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    owner: { type: ObjectId, ref: 'User', required: true },
    members: [{ type: ObjectId, ref: 'User' }],
    archived: { type: Boolean, default: false },
  },
  { timestamps: true }
);


projectSchema.index({ members: 1 });


projectSchema.pre('save', function () {
  if (!this.members.some((id) => id.equals(this.owner))) this.members.push(this.owner);
});

export default mongoose.model('Project', projectSchema);
