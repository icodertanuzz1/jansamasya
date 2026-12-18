import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    complaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      default: null
    },
    type: {
      type: String,
      enum: [
        'COMPLAINT_SUBMITTED',
        'DEPARTMENT_ASSIGNED',
        'OFFICER_ACCEPTED',
        'STATUS_CHANGED',
        'NEW_REMARK',
        'ESCALATION',
        'RESOLUTION_SUBMITTED',
        'CITIZEN_FEEDBACK',
        'SYSTEM'
      ],
      required: true
    },
    titleEn: { type: String, required: true, trim: true },
    titleHi: { type: String, trim: true },
    messageEn: { type: String, required: true, trim: true },
    messageHi: { type: String, trim: true },
    isRead: { type: Boolean, default: false, index: true },
    readAt: { type: Date }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

export default mongoose.model('Notification', notificationSchema);
