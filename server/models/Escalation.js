import mongoose from 'mongoose';

const escalationSchema = new mongoose.Schema(
  {
    complaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
      index: true
    },
    policy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EscalationPolicy'
    },
    fromOfficer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    escalatedToAdmin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    district: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'District',
      index: true
    },
    reason: {
      type: String,
      required: true,
      trim: true
    },
    overdueHours: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['OPEN', 'REASSIGNED', 'RESOLVED'],
      default: 'OPEN',
      index: true
    },
    reassignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    resolvedAt: {
      type: Date
    }
  },
  { timestamps: true }
);

export default mongoose.model('Escalation', escalationSchema);
