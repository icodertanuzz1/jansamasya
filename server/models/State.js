import mongoose from 'mongoose';

const stateSchema = new mongoose.Schema(
  {
    lgdCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true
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
    type: {
      type: String,
      enum: ['STATE', 'UNION_TERRITORY'],
      required: true
    },
    isoCode: {
      type: String,
      trim: true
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

export default mongoose.model('State', stateSchema);
