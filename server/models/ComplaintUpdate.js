import mongoose from 'mongoose';

const complaintUpdateSchema = new mongoose.Schema(
  {
    complaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
      index: true
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    actorRole: {
      type: String,
      required: true
    },
    actionType: {
      type: String,
      enum: [
        'CREATED',
        'ROUTED',
        'ROUTING_VERIFIED',
        'ASSIGNED',
        'ACCEPTED',
        'STATUS_CHANGED',
        'REMARK',
        'EVIDENCE_UPLOADED',
        'ESCALATED',
        'MERGED_DUPLICATE',
        'FEEDBACK_SUBMITTED',
        'REOPENED'
      ],
      required: true
    },
    previousStatus: { type: String },
    newStatus: { type: String },
    remark: { type: String, trim: true, maxlength: 2000 },
    evidencePhotos: [
      {
        url: { type: String, required: true },
        publicId: { type: String },
        storageProvider: { type: String, default: 'local' }
      }
    ],
    isInternalNote: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

complaintUpdateSchema.index({ complaint: 1, createdAt: 1 });

export default mongoose.model('ComplaintUpdate', complaintUpdateSchema);
