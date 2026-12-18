import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 120
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 20
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    role: {
      type: String,
      enum: ['CITIZEN', 'DEPARTMENT_OFFICER', 'LOCAL_ADMIN', 'SUPER_ADMIN'],
      default: 'CITIZEN',
      index: true
    },
    preferredLanguage: {
      type: String,
      enum: ['en', 'hi'],
      default: 'en'
    },
    jurisdiction: {
      state: { type: mongoose.Schema.Types.ObjectId, ref: 'State', index: true },
      district: { type: mongoose.Schema.Types.ObjectId, ref: 'District', index: true },
      areaType: { type: String, enum: ['URBAN', 'RURAL', 'ALL'], default: 'ALL' },
      urbanLocalBody: { type: mongoose.Schema.Types.ObjectId, ref: 'UrbanLocalBody' },
      block: { type: mongoose.Schema.Types.ObjectId, ref: 'Block' },
      localAuthority: { type: mongoose.Schema.Types.ObjectId, ref: 'LocalAuthority' }
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department'
    },
    savedLocation: {
      state: { type: mongoose.Schema.Types.ObjectId, ref: 'State' },
      district: { type: mongoose.Schema.Types.ObjectId, ref: 'District' },
      areaType: { type: String, enum: ['URBAN', 'RURAL'] },
      urbanLocalBody: { type: mongoose.Schema.Types.ObjectId, ref: 'UrbanLocalBody' },
      ward: { type: mongoose.Schema.Types.ObjectId, ref: 'Ward' },
      subDistrict: { type: mongoose.Schema.Types.ObjectId, ref: 'SubDistrict' },
      block: { type: mongoose.Schema.Types.ObjectId, ref: 'Block' },
      gramPanchayat: { type: mongoose.Schema.Types.ObjectId, ref: 'GramPanchayat' },
      village: { type: mongoose.Schema.Types.ObjectId, ref: 'Village' },
      pinCode: { type: String, trim: true }
    },
    isActive: {
      type: Boolean,
      default: true
    },
    lastLoginAt: {
      type: Date
    }
  },
  { timestamps: true }
);

userSchema.index({ role: 1, 'jurisdiction.district': 1, 'jurisdiction.localAuthority': 1 });

export default mongoose.model('User', userSchema);
