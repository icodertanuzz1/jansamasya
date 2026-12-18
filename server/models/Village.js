import mongoose from 'mongoose';

const villageSchema = new mongoose.Schema(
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
    district: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'District',
      required: true,
      index: true
    },
    subDistrict: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SubDistrict',
      index: true
    },
    block: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Block',
      index: true
    },
    gramPanchayat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GramPanchayat',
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
    pinCode: {
      type: String,
      trim: true,
      index: true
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

villageSchema.index({ district: 1, gramPanchayat: 1, nameEn: 1 });

export default mongoose.model('Village', villageSchema);
