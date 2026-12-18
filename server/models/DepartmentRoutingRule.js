import mongoose from 'mongoose';

const routingRuleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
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
      default: null,
      index: true
    },
    areaType: {
      type: String,
      enum: ['URBAN', 'RURAL', 'BOTH'],
      required: true,
      index: true
    },
    urbanLocalBody: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'UrbanLocalBody',
      default: null
    },
    block: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Block',
      default: null
    },
    categorySlug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true
    },
    subcategorySlug: {
      type: String,
      trim: true,
      lowercase: true,
      default: null
    },
    infrastructureOwnership: {
      type: String,
      enum: [
        'DEFAULT',
        'MUNICIPAL',
        'PANCHAYAT',
        'PWD_STATE',
        'NHAI',
        'JAL_NIGAM',
        'DISCOM',
        'STATE_DEPT',
        'DEVELOPMENT_AUTHORITY',
        'UNKNOWN'
      ],
      default: 'DEFAULT'
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true
    },
    localAuthority: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LocalAuthority',
      required: true
    },
    confidenceLevel: {
      type: String,
      enum: ['HIGH', 'MEDIUM', 'LOW'],
      required: true,
      default: 'MEDIUM'
    },
    officialSourceUrl: {
      type: String,
      required: true,
      trim: true
    },
    verificationStatus: {
      type: String,
      enum: ['APPROVED', 'PENDING', 'DEPRECATED'],
      default: 'APPROVED',
      index: true
    },
    notes: {
      type: String,
      trim: true
    },
    effectiveDate: {
      type: Date,
      default: Date.now
    },
    priorityOrder: {
      type: Number,
      default: 100
    },
    isActive: {
      type: Boolean,
      default: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  { timestamps: true }
);

routingRuleSchema.index({ state: 1, district: 1, areaType: 1, categorySlug: 1, isActive: 1 });

export default mongoose.model('DepartmentRoutingRule', routingRuleSchema);
