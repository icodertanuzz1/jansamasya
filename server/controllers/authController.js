import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { signToken } from '../middleware/auth.js';
import { recordAuditLog } from '../utils/audit.js';

function sanitizeUser(user) {
  return {
    id: user._id,
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    preferredLanguage: user.preferredLanguage,
    jurisdiction: user.jurisdiction,
    department: user.department,
    savedLocation: user.savedLocation,
    isActive: user.isActive,
    createdAt: user.createdAt
  };
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, preferredLanguage } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    phone: phone || undefined,
    passwordHash,
    role: 'CITIZEN',
    preferredLanguage
  });

  const token = signToken(user);

  await recordAuditLog({
    actor: user._id,
    actorRole: user.role,
    action: 'USER_REGISTERED',
    resourceType: 'User',
    resourceId: user._id,
    ipAddress: req.ip
  });

  res.status(201).json({
    success: true,
    token,
    user: sanitizeUser(user)
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');

  if (!user || !user.isActive) {
    throw new AppError('Invalid email or password', 401);
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    throw new AppError('Invalid email or password', 401);
  }

  user.lastLoginAt = new Date();
  await user.save();

  const populated = await User.findById(user._id)
    .populate('jurisdiction.state', 'nameEn nameHi lgdCode')
    .populate('jurisdiction.district', 'nameEn nameHi lgdCode')
    .populate('jurisdiction.localAuthority', 'nameEn nameHi code')
    .populate('department', 'nameEn nameHi code');

  const token = signToken(user);

  await recordAuditLog({
    actor: user._id,
    actorRole: user.role,
    action: 'USER_LOGIN',
    resourceType: 'User',
    resourceId: user._id,
    jurisdictionDistrict: user.jurisdiction?.district || null,
    ipAddress: req.ip
  });

  res.json({
    success: true,
    token,
    user: sanitizeUser(populated)
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('jurisdiction.state', 'nameEn nameHi lgdCode')
    .populate('jurisdiction.district', 'nameEn nameHi lgdCode')
    .populate('jurisdiction.localAuthority', 'nameEn nameHi code')
    .populate('department', 'nameEn nameHi code')
    .populate('savedLocation.state', 'nameEn nameHi lgdCode')
    .populate('savedLocation.district', 'nameEn nameHi lgdCode')
    .populate('savedLocation.urbanLocalBody', 'nameEn nameHi ulbType')
    .populate('savedLocation.ward', 'wardNumber nameEn nameHi')
    .populate('savedLocation.subDistrict', 'nameEn nameHi localTerm')
    .populate('savedLocation.block', 'nameEn nameHi')
    .populate('savedLocation.gramPanchayat', 'nameEn nameHi')
    .populate('savedLocation.village', 'nameEn nameHi');

  res.json({
    success: true,
    user: sanitizeUser(user)
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body.name !== undefined) updates.name = req.body.name;
  if (req.body.phone !== undefined) updates.phone = req.body.phone;
  if (req.body.preferredLanguage !== undefined) updates.preferredLanguage = req.body.preferredLanguage;
  if (req.body.savedLocation !== undefined) {
    const cleanLoc = {};
    for (const [key, val] of Object.entries(req.body.savedLocation)) {
      if (val) cleanLoc[key] = val;
    }
    updates.savedLocation = cleanLoc;
  }

  const updated = await User.findByIdAndUpdate(req.user._id, updates, { new: true })
    .populate('jurisdiction.state', 'nameEn nameHi lgdCode')
    .populate('jurisdiction.district', 'nameEn nameHi lgdCode')
    .populate('jurisdiction.localAuthority', 'nameEn nameHi code')
    .populate('department', 'nameEn nameHi code');

  res.json({
    success: true,
    user: sanitizeUser(updated)
  });
});
