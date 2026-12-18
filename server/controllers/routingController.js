import DepartmentRoutingRule from '../models/DepartmentRoutingRule.js';
import { evaluateDepartmentRouting } from '../services/routingService.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { hasJurisdictionAccess } from '../middleware/auth.js';
import { recordAuditLog } from '../utils/audit.js';

export const evaluateRoutingPreview = asyncHandler(async (req, res) => {
  const {
    stateId,
    districtId,
    areaType,
    urbanLocalBodyId,
    blockId,
    categorySlug,
    subcategorySlug,
    infrastructureOwnership
  } = req.body;

  if (!stateId || !districtId || !areaType || !categorySlug) {
    throw new AppError('stateId, districtId, areaType, and categorySlug are required', 400);
  }

  const result = await evaluateDepartmentRouting({
    stateId,
    districtId,
    areaType,
    urbanLocalBodyId,
    blockId,
    categorySlug,
    subcategorySlug,
    infrastructureOwnership: infrastructureOwnership || 'UNKNOWN'
  });

  res.json({ success: true, data: result });
});

export const listRoutingRules = asyncHandler(async (req, res) => {
  const { stateId, districtId, areaType, categorySlug, verificationStatus } = req.query;
  const filter = {};

  if (req.user.role === 'LOCAL_ADMIN' && req.user.jurisdiction?.district) {
    filter.$or = [{ district: req.user.jurisdiction.district }, { district: null }];
    if (req.user.jurisdiction?.state) filter.state = req.user.jurisdiction.state;
  } else {
    if (stateId) filter.state = stateId;
    if (districtId) filter.district = districtId;
  }

  if (areaType) filter.areaType = areaType;
  if (categorySlug) filter.categorySlug = categorySlug.toLowerCase();
  if (verificationStatus) filter.verificationStatus = verificationStatus;

  const rules = await DepartmentRoutingRule.find(filter)
    .populate('state', 'nameEn lgdCode')
    .populate('district', 'nameEn lgdCode')
    .populate('urbanLocalBody', 'nameEn ulbType')
    .populate('block', 'nameEn')
    .populate('department', 'code nameEn nameHi')
    .populate('localAuthority', 'code nameEn nameHi officialPortalUrl')
    .sort({ priorityOrder: 1, updatedAt: -1 })
    .lean();

  res.json({ success: true, data: rules });
});

export const createRoutingRule = asyncHandler(async (req, res) => {
  const payload = {
    ...req.body,
    createdBy: req.user._id,
    updatedBy: req.user._id
  };

  if (
    req.user.role === 'LOCAL_ADMIN' &&
    !hasJurisdictionAccess(req.user, { state: payload.state, district: payload.district })
  ) {
    throw new AppError('Forbidden: cannot create routing rule outside your jurisdiction', 403);
  }

  const rule = await DepartmentRoutingRule.create(payload);

  await recordAuditLog({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'ROUTING_RULE_CREATED',
    resourceType: 'DepartmentRoutingRule',
    resourceId: rule._id,
    jurisdictionDistrict: rule.district || null,
    metadata: { categorySlug: rule.categorySlug, confidenceLevel: rule.confidenceLevel },
    ipAddress: req.ip
  });

  const populated = await DepartmentRoutingRule.findById(rule._id)
    .populate('state', 'nameEn lgdCode')
    .populate('district', 'nameEn lgdCode')
    .populate('department', 'code nameEn nameHi')
    .populate('localAuthority', 'code nameEn nameHi');

  res.status(201).json({ success: true, data: populated });
});

export const updateRoutingRule = asyncHandler(async (req, res) => {
  const existing = await DepartmentRoutingRule.findById(req.params.id);
  if (!existing) throw new AppError('Routing rule not found', 404);

  if (
    req.user.role === 'LOCAL_ADMIN' &&
    !hasJurisdictionAccess(req.user, { state: existing.state, district: existing.district })
  ) {
    throw new AppError('Forbidden: outside your jurisdiction', 403);
  }

  const updated = await DepartmentRoutingRule.findByIdAndUpdate(
    req.params.id,
    { ...req.body, updatedBy: req.user._id },
    { new: true }
  )
    .populate('state', 'nameEn lgdCode')
    .populate('district', 'nameEn lgdCode')
    .populate('department', 'code nameEn nameHi')
    .populate('localAuthority', 'code nameEn nameHi');

  await recordAuditLog({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'ROUTING_RULE_UPDATED',
    resourceType: 'DepartmentRoutingRule',
    resourceId: updated._id,
    jurisdictionDistrict: updated.district || null,
    metadata: {
      verificationStatus: updated.verificationStatus,
      isActive: updated.isActive,
      confidenceLevel: updated.confidenceLevel
    },
    ipAddress: req.ip
  });

  res.json({ success: true, data: updated });
});
