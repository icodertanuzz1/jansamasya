import mongoose from 'mongoose';

const districtSchema = new mongoose.Schema(
  {
    lgdCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true
    },
    state: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'State',
      required: true,
      index: true
    },
    stateLgdCode: {
      type: String,
      required: true,
      trim: true
    },
    nameEn: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    nameHi: {
      type: String,
      trim: true
    },
    censusCode: {
      type: String,
      trim: true
    },
    centerPoint: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number],
        default: [77.7064, 28.9845]
      }
    },
    verificationStatus: {
      type: String,
      enum: ['verified', 'pilot_seed', 'pending_lgd_import'],
      default: 'verified'
    },
    datasetVersion: {
      type: String,
      default: 'lgd-2026-core'
    },
    sourceUrl: {
      type: String,
      default: 'https://lgdirectory.gov.in/'
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

districtSchema.index({ state: 1, nameEn: 1 });
districtSchema.index({ centerPoint: '2dsphere' });

export default mongoose.model('District', districtSchema);
