import Department from '../models/Department.js';
import LocalAuthority from '../models/LocalAuthority.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { hasJurisdictionAccess } from '../middleware/auth.js';
import { recordAuditLog } from '../utils/audit.js';

export const listDepartments = asyncHandler(async (req, res) => {
  const { stateId, districtId } = req.query;
  const departments = await Department.find({ isActive: true }).sort({ nameEn: 1 }).lean();

  const authFilter = { isActive: true };
  if (stateId) authFilter.state = stateId;
  if (districtId) {
    authFilter.$or = [{ district: districtId }, { district: null }];
  }

  const localAuthorities = await LocalAuthority.find(authFilter)
    .populate('department', 'code nameEn nameHi')
    .populate('state', 'nameEn nameHi lgdCode')
    .populate('district', 'nameEn nameHi lgdCode')
    .sort({ nameEn: 1 })
    .lean();

  res.json({
    success: true,
    data: {
      departments,
      localAuthorities
    }
  });
});

export const createLocalAuthority = asyncHandler(async (req, res) => {
  const {
    code,
    nameEn,
    nameHi,
    department,
    state,
    district,
    areaScope,
    urbanLocalBody,
    block,
    officialPortalUrl,
    helpline,
    contactEmail,
    verificationStatus
  } = req.body;

  if (
    req.user.role === 'LOCAL_ADMIN' &&
    !hasJurisdictionAccess(req.user, { state, district })
  ) {
    throw new AppError('Forbidden: cannot create authority outside your jurisdiction', 403);
  }

  const authority = await LocalAuthority.create({
    code,
    nameEn,
    nameHi,
    department,
    state,
    district: district || undefined,
    areaScope: areaScope || 'BOTH',
    urbanLocalBody: urbanLocalBody || undefined,
    block: block || undefined,
    officialPortalUrl,
    helpline,
    contactEmail,
    verificationStatus: verificationStatus || 'verified'
  });

  await recordAuditLog({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'LOCAL_AUTHORITY_CREATED',
    resourceType: 'LocalAuthority',
    resourceId: authority._id,
    jurisdictionDistrict: district || null,
    ipAddress: req.ip
  });

  res.status(201).json({ success: true, data: authority });
});

export const updateLocalAuthority = asyncHandler(async (req, res) => {
  const existing = await LocalAuthority.findById(req.params.id);
  if (!existing) throw new AppError('Local authority not found', 404);

  if (
    req.user.role === 'LOCAL_ADMIN' &&
    !hasJurisdictionAccess(req.user, { state: existing.state, district: existing.district })
  ) {
    throw new AppError('Forbidden: outside your jurisdiction', 403);
  }

  const updated = await LocalAuthority.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, data: updated });
});
