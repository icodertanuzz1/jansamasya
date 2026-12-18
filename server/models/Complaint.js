import mongoose from 'mongoose';

export const COMPLAINT_STATUSES = [
  'Submitted',
  'Under Review',
  'Department Verification Required',
  'Assigned',
  'Accepted',
  'In Progress',
  'Resolved',
  'Rejected',
  'Escalated',
  'Reopened'
];

const mediaItemSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String },
    mimeType: { type: String },
    sizeBytes: { type: Number },
    storageProvider: { type: String, enum: ['cloudinary', 'local'], default: 'local' }
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintCode: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    citizen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 4000
    },
    categorySlug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true
    },
    subcategorySlug: {
      type: String,
      lowercase: true,
      trim: true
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
      default: 'UNKNOWN'
    },
    location: {
      state: { type: mongoose.Schema.Types.ObjectId, ref: 'State', required: true, index: true },
      district: { type: mongoose.Schema.Types.ObjectId, ref: 'District', required: true, index: true },
      areaType: { type: String, enum: ['URBAN', 'RURAL'], required: true, index: true },
      urbanLocalBody: { type: mongoose.Schema.Types.ObjectId, ref: 'UrbanLocalBody' },
      ward: { type: mongoose.Schema.Types.ObjectId, ref: 'Ward' },
      locality: { type: String, trim: true },
      subDistrict: { type: mongoose.Schema.Types.ObjectId, ref: 'SubDistrict' },
      block: { type: mongoose.Schema.Types.ObjectId, ref: 'Block' },
      gramPanchayat: { type: mongoose.Schema.Types.ObjectId, ref: 'GramPanchayat' },
      village: { type: mongoose.Schema.Types.ObjectId, ref: 'Village' },
      habitation: { type: String, trim: true },
      address: { type: String, required: true, trim: true, maxlength: 400 },
      landmark: { type: String, trim: true, maxlength: 200 },
      pinCode: { type: String, trim: true, maxlength: 10 },
      coordinates: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point'
        },
        coordinates: {
          type: [Number],
          required: true,
          validate: {
            validator: (val) =>
              Array.isArray(val) &&
              val.length === 2 &&
              val[0] >= -180 &&
              val[0] <= 180 &&
              val[1] >= -90 &&
              val[1] <= 90,
            message: 'Coordinates must be [longitude, latitude]'
          }
        }
      },
      locationSource: {
        type: String,
        enum: ['GPS', 'MAP_PICKER', 'MANUAL'],
        default: 'MAP_PICKER'
      },
      locationVerified: {
        type: Boolean,
        default: false
      }
    },
    media: {
      photos: { type: [mediaItemSchema], default: [] },
      video: { type: mediaItemSchema, default: null }
    },
    incidentDateTime: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: COMPLAINT_STATUSES,
      default: 'Submitted',
      index: true
    },
    routing: {
      department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', index: true },
      localAuthority: { type: mongoose.Schema.Types.ObjectId, ref: 'LocalAuthority', index: true },
      ruleUsed: { type: mongoose.Schema.Types.ObjectId, ref: 'DepartmentRoutingRule' },
      confidenceLevel: { type: String, enum: ['HIGH', 'MEDIUM', 'LOW'], default: 'LOW' },
      routingReason: { type: String, trim: true },
      needsAdminVerification: { type: Boolean, default: false, index: true },
      assignedOfficer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
      assignedAt: { type: Date },
      acceptedAt: { type: Date }
    },
    priority: {
      suggestedPriority: {
        type: String,
        enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
        default: 'MEDIUM'
      },
      priorityScore: { type: Number, default: 25 },
      officialPriority: {
        type: String,
        enum: ['UNSET', 'LOW', 'MEDIUM', 'HIGH', 'URGENT'],
        default: 'UNSET'
      }
    },
    upvoteCount: {
      type: Number,
      default: 0,
      min: 0
    },
    duplicateOf: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      default: null
    },
    mergedDuplicates: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Complaint'
      }
    ],
    potentialDuplicates: [
      {
        complaint: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint' },
        distanceMeters: { type: Number },
        similarityScore: { type: Number }
      }
    ],
    sla: {
      policyId: { type: mongoose.Schema.Types.ObjectId, ref: 'EscalationPolicy' },
      targetHours: { type: Number, default: 360 },
      isInternalTarget: { type: Boolean, default: true },
      statutoryBasis: { type: String },
      dueAt: { type: Date, index: true },
      isOverdue: { type: Boolean, default: false, index: true },
      escalatedAt: { type: Date }
    },
    isDemoData: {
      type: Boolean,
      default: false,
      index: true
    },
    isPublic: {
      type: Boolean,
      default: true
    },
    resolvedAt: {
      type: Date
    }
  },
  { timestamps: true }
);

complaintSchema.index({ 'location.coordinates': '2dsphere' });
complaintSchema.index({ 'location.state': 1, 'location.district': 1, status: 1, categorySlug: 1 });
complaintSchema.index({ title: 'text', description: 'text', 'location.address': 'text' });

export default mongoose.model('Complaint', complaintSchema);
