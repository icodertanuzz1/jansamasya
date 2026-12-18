import mongoose from 'mongoose';

const escalationPolicySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    state: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'State',
      default: null
    },
    district: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'District',
      default: null
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null
    },
    categorySlug: {
      type: String,
      lowercase: true,
      trim: true,
      default: null
    },
    targetHours: {
      type: Number,
      required: true,
      min: 1
    },
    escalationLevel2Hours: {
      type: Number,
      min: 1
    },
    isInternalTarget: {
      type: Boolean,
      default: true
    },
    statutoryBasis: {
      type: String,
      trim: true,
      default: 'Internal JanSamasya project target (configurable per jurisdiction)'
    },
    autoReassignToAdmin: {
      type: Boolean,
      default: false
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

escalationPolicySchema.index({ state: 1, district: 1, department: 1, categorySlug: 1, isActive: 1 });

export default mongoose.model('EscalationPolicy', escalationPolicySchema);
