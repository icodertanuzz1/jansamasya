import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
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
    categoryGroup: {
      type: String,
      enum: ['URBAN', 'RURAL', 'INFRASTRUCTURE', 'UTILITIES', 'HEALTH_EDU', 'ADMIN_ENV', 'OTHER'],
      default: 'OTHER'
    },
    description: {
      type: String,
      trim: true
    },
    isDefaultSystem: {
      type: Boolean,
      default: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

export default mongoose.model('Department', departmentSchema);
