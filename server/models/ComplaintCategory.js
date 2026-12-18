import mongoose from 'mongoose';

const complaintCategorySchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    nameEn: {
      type: String,
      required: true,
      trim: true
    },
    nameHi: {
      type: String,
      trim: true
    },
    iconName: {
      type: String,
      default: 'AlertCircle'
    },
    requiresOwnershipClarification: {
      type: Boolean,
      default: false
    },
    subcategories: [
      {
        slug: { type: String, required: true, lowercase: true, trim: true },
        nameEn: { type: String, required: true, trim: true },
        nameHi: { type: String, trim: true }
      }
    ],
    defaultUrgencyWeight: {
      type: Number,
      default: 1,
      min: 1,
      max: 5
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

export default mongoose.model('ComplaintCategory', complaintCategorySchema);
