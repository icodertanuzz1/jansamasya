import mongoose from 'mongoose';

const gramPanchayatSchema = new mongoose.Schema(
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
    block: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Block',
      required: true,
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

gramPanchayatSchema.index({ block: 1, nameEn: 1 });

export default mongoose.model('GramPanchayat', gramPanchayatSchema);
