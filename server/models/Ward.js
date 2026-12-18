import mongoose from 'mongoose';

const wardSchema = new mongoose.Schema(
  {
    lgdCode: {
      type: String,
      trim: true,
      sparse: true,
      index: true
    },
    state: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'State',
      required: true,
      index: true
    },
    district: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'District',
      required: true,
      index: true
    },
    urbanLocalBody: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'UrbanLocalBody',
      required: true,
      index: true
    },
    wardNumber: {
      type: Number,
      required: true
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
    pinCode: {
      type: String,
      trim: true
    },
    verificationStatus: {
      type: String,
      enum: ['verified', 'pilot_seed', 'pending_lgd_import'],
      default: 'pilot_seed'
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

wardSchema.index({ urbanLocalBody: 1, wardNumber: 1 }, { unique: true });

export default mongoose.model('Ward', wardSchema);
