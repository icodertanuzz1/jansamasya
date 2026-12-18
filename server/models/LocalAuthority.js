import mongoose from 'mongoose';

const localAuthoritySchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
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
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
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
      index: true
    },
    areaScope: {
      type: String,
      enum: ['URBAN', 'RURAL', 'BOTH'],
      default: 'BOTH'
    },
    urbanLocalBody: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'UrbanLocalBody'
    },
    block: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Block'
    },
    officialPortalUrl: {
      type: String,
      trim: true
    },
    helpline: {
      type: String,
      trim: true
    },
    contactEmail: {
      type: String,
      trim: true
    },
    verificationStatus: {
      type: String,
      enum: ['verified', 'pilot_seed', 'unverified'],
      default: 'verified'
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

localAuthoritySchema.index({ state: 1, district: 1, department: 1 });

export default mongoose.model('LocalAuthority', localAuthoritySchema);
