import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import ComplaintCategory from '../models/ComplaintCategory.js';
import EscalationPolicy from '../models/EscalationPolicy.js';
import AuditLog from '../models/AuditLog.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { recordAuditLog } from '../utils/audit.js';

export const listCategories = asyncHandler(async (_req, res) => {
  const categories = await ComplaintCategory.find({ isActive: true }).sort({ nameEn: 1 }).lean();
  res.json({ success: true, data: categories });
});

export const createCategory = asyncHandler(async (req, res) => {
  const cat = await ComplaintCategory.create(req.body);
  await recordAuditLog({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'CATEGORY_CREATED',
    resourceType: 'ComplaintCategory',
    resourceId: cat._id,
    ipAddress: req.ip
  });
  res.status(201).json({ success: true, data: cat });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const cat = await ComplaintCategory.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!cat) throw new AppError('Category not found', 404);
  res.json({ success: true, data: cat });
});

export const listEscalationPolicies = asyncHandler(async (_req, res) => {
  const policies = await EscalationPolicy.find()
    .populate('state', 'nameEn')
    .populate('district', 'nameEn')
    .populate('department', 'nameEn')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ success: true, data: policies });
});

export const createEscalationPolicy = asyncHandler(async (req, res) => {
  const policy = await EscalationPolicy.create(req.body);
  await recordAuditLog({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'ESCALATION_POLICY_CREATED',
    resourceType: 'EscalationPolicy',
    resourceId: policy._id,
    ipAddress: req.ip
  });
  res.status(201).json({ success: true, data: policy });
});

export const updateEscalationPolicy = asyncHandler(async (req, res) => {
  const policy = await EscalationPolicy.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!policy) throw new AppError('Escalation policy not found', 404);
  res.json({ success: true, data: policy });
});

export const listUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.user.role === 'LOCAL_ADMIN' && req.user.jurisdiction?.district) {
    filter['jurisdiction.district'] = req.user.jurisdiction.district;
    filter.role = 'DEPARTMENT_OFFICER';
  }
  const users = await User.find(filter)
    .select('-passwordHash')
    .populate('jurisdiction.state', 'nameEn')
    .populate('jurisdiction.district', 'nameEn')
    .populate('jurisdiction.localAuthority', 'nameEn')
    .populate('department', 'nameEn')
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  res.json({ success: true, data: users });
});

export const createOfficialUser = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role, jurisdiction, department } = req.body;

  if (req.user.role === 'LOCAL_ADMIN' && role !== 'DEPARTMENT_OFFICER') {
    throw new AppError('Local administrators can only create DEPARTMENT_OFFICER accounts', 403);
  }

  const existing = await User.findOne({ email: String(email).toLowerCase() });
  if (existing) throw new AppError('User with this email already exists', 409);

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email: String(email).toLowerCase(),
    phone,
    passwordHash,
    role,
    jurisdiction:
      req.user.role === 'LOCAL_ADMIN'
        ? {
            ...jurisdiction,
            state: req.user.jurisdiction?.state,
            district: req.user.jurisdiction?.district
          }
        : jurisdiction,
    department
  });

  await recordAuditLog({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'OFFICIAL_ACCOUNT_CREATED',
    resourceType: 'User',
    resourceId: user._id,
    jurisdictionDistrict: user.jurisdiction?.district || null,
    metadata: { role: user.role },
    ipAddress: req.ip
  });

  res.status(201).json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      jurisdiction: user.jurisdiction
    }
  });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: req.body.isActive, role: req.body.role },
    { new: true }
  ).select('-passwordHash');
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, data: user });
});

export const listAuditLogs = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.action) filter.action = req.query.action;
  const logs = await AuditLog.find(filter)
    .populate('actor', 'name email role')
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  res.json({ success: true, data: logs });
});
