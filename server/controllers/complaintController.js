import Complaint from '../models/Complaint.js';
import ComplaintUpdate from '../models/ComplaintUpdate.js';
import ComplaintVote from '../models/ComplaintVote.js';
import ComplaintCategory from '../models/ComplaintCategory.js';
import State from '../models/State.js';
import District from '../models/District.js';
import Feedback from '../models/Feedback.js';
import User from '../models/User.js';
import Escalation from '../models/Escalation.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { serializeComplaint } from '../utils/sanitize.js';
import { hasJurisdictionAccess } from '../middleware/auth.js';
import { storeMediaFile } from '../middleware/upload.js';
import { evaluateDepartmentRouting } from '../services/routingService.js';
import { findPotentialDuplicates } from '../services/duplicateService.js';
import { resolveEscalationPolicy } from '../services/escalationService.js';
import { sendNotification, emitComplaintUpdate } from '../services/notificationService.js';
import { recordAuditLog } from '../utils/audit.js';
import { createComplaintSchema } from '../validators/complaintValidator.js';

function computeSuggestedPriority({ urgencyWeight = 2, upvoteCount = 0, description = '' }) {
  let score = urgencyWeight * 15 + Math.min(upvoteCount * 3, 30);
  const urgentKeywords = /(collapse|live wire|sparking|flood|overflowing|accident|emergency|hospital|blocked)/i;
  if (urgentKeywords.test(description)) score += 20;

  let suggestedPriority = 'LOW';
  if (score >= 75) suggestedPriority = 'CRITICAL';
  else if (score >= 50) suggestedPriority = 'HIGH';
  else if (score >= 30) suggestedPriority = 'MEDIUM';

  return { suggestedPriority, priorityScore: score };
}

async function generateComplaintCode(stateLgdCode = '00') {
  const year = new Date().getFullYear();
  const suffix = Math.floor(100000 + Math.random() * 900000);
  const candidate = `JS-${year}-${String(stateLgdCode).padStart(2, '0')}-${suffix}`;
  const exists = await Complaint.exists({ complaintCode: candidate });
  if (exists) return generateComplaintCode(stateLgdCode);
  return candidate;
}

export const createComplaint = asyncHandler(async (req, res) => {
  const rawBody = { ...req.body };
  if (typeof rawBody.location === 'string') {
    try {
      rawBody.location = JSON.parse(rawBody.location);
    } catch {
      throw new AppError('Invalid JSON format in location field', 400);
    }
  }

  const parsed = createComplaintSchema.safeParse(rawBody);
  if (!parsed.success) {
    throw new AppError(
      'Complaint validation failed',
      400,
      parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
    );
  }

  const data = parsed.data;
  const loc = data.location;

  const [stateDoc, districtDoc, categoryDoc] = await Promise.all([
    State.findById(loc.state).lean(),
    District.findById(loc.district).lean(),
    ComplaintCategory.findOne({ slug: data.categorySlug }).lean()
  ]);

  if (!stateDoc) throw new AppError('Selected State/UT not found', 400);
  if (!districtDoc || String(districtDoc.state) !== String(stateDoc._id)) {
    throw new AppError('Selected District does not belong to selected State/UT', 400);
  }

  const photoFiles = req.files?.photos || [];
  const videoFile = req.files?.video?.[0] || null;

  const photos = [];
  for (const file of photoFiles) {
    photos.push(await storeMediaFile(file, 'jansamasya/complaints/photos'));
  }
  const video = videoFile ? await storeMediaFile(videoFile, 'jansamasya/complaints/videos') : null;

  const coordinates = [loc.longitude, loc.latitude];

  const potentialDuplicates = await findPotentialDuplicates({
    coordinates,
    categorySlug: data.categorySlug,
    title: data.title,
    description: data.description
  });

  const routingResult = await evaluateDepartmentRouting({
    stateId: loc.state,
    districtId: loc.district,
    areaType: loc.areaType,
    urbanLocalBodyId: loc.urbanLocalBody || null,
    blockId: loc.block || null,
    categorySlug: data.categorySlug,
    subcategorySlug: data.subcategorySlug || null,
    infrastructureOwnership: data.infrastructureOwnership
  });

  const slaPolicy = await resolveEscalationPolicy({
    stateId: loc.state,
    districtId: loc.district,
    departmentId: routingResult.department,
    categorySlug: data.categorySlug
  });

  const dueAt = new Date(Date.now() + slaPolicy.targetHours * 60 * 60 * 1000);
  const priorityInfo = computeSuggestedPriority({
    urgencyWeight: categoryDoc?.defaultUrgencyWeight || 2,
    upvoteCount: 0,
    description: data.description
  });

  const complaintCode = await generateComplaintCode(stateDoc.lgdCode);

  const complaint = await Complaint.create({
    complaintCode,
    citizen: req.user._id,
    title: data.title,
    description: data.description,
    categorySlug: data.categorySlug,
    subcategorySlug: data.subcategorySlug || undefined,
    infrastructureOwnership: data.infrastructureOwnership,
    location: {
      state: loc.state,
      district: loc.district,
      areaType: loc.areaType,
      urbanLocalBody: loc.areaType === 'URBAN' ? loc.urbanLocalBody || undefined : undefined,
      ward: loc.areaType === 'URBAN' ? loc.ward || undefined : undefined,
      locality: loc.areaType === 'URBAN' ? loc.locality || undefined : undefined,
      subDistrict: loc.areaType === 'RURAL' ? loc.subDistrict || undefined : undefined,
      block: loc.areaType === 'RURAL' ? loc.block || undefined : undefined,
      gramPanchayat: loc.areaType === 'RURAL' ? loc.gramPanchayat || undefined : undefined,
      village: loc.areaType === 'RURAL' ? loc.village || undefined : undefined,
      habitation: loc.areaType === 'RURAL' ? loc.habitation || undefined : undefined,
      address: loc.address,
      landmark: loc.landmark || undefined,
      pinCode: loc.pinCode || undefined,
      coordinates: { type: 'Point', coordinates },
      locationSource: loc.locationSource,
      locationVerified: loc.locationVerified
    },
    media: { photos, video },
    incidentDateTime: data.incidentDateTime ? new Date(data.incidentDateTime) : new Date(),
    status: routingResult.initialStatus,
    routing: {
      department: routingResult.department || undefined,
      localAuthority: routingResult.localAuthority || undefined,
      ruleUsed: routingResult.ruleUsed || undefined,
      confidenceLevel: routingResult.confidenceLevel,
      routingReason: routingResult.routingReason,
      needsAdminVerification: routingResult.needsAdminVerification,
      assignedOfficer: routingResult.assignedOfficer || undefined,
      assignedAt: routingResult.assignedOfficer ? new Date() : undefined
    },
    priority: {
      ...priorityInfo,
      officialPriority: 'UNSET'
    },
    potentialDuplicates: potentialDuplicates.map((d) => ({
      complaint: d.complaint,
      distanceMeters: d.distanceMeters,
      similarityScore: d.similarityScore
    })),
    sla: {
      policyId: slaPolicy.policyId || undefined,
      targetHours: slaPolicy.targetHours,
      isInternalTarget: slaPolicy.isInternalTarget,
      statutoryBasis: slaPolicy.statutoryBasis,
      dueAt,
      isOverdue: false
    }
  });

  await ComplaintUpdate.create([
    {
      complaint: complaint._id,
      actor: req.user._id,
      actorRole: req.user.role,
      actionType: 'CREATED',
      newStatus: 'Submitted',
      remark: 'Citizen submitted civic grievance report.'
    },
    {
      complaint: complaint._id,
      actor: req.user._id,
      actorRole: 'SYSTEM',
      actionType: 'ROUTED',
      previousStatus: 'Submitted',
      newStatus: routingResult.initialStatus,
      remark: routingResult.routingReason
    }
  ]);

  await sendNotification({
    recipient: req.user._id,
    complaint: complaint._id,
    type: 'COMPLAINT_SUBMITTED',
    titleEn: `Complaint Registered (${complaint.complaintCode})`,
    titleHi: `शिकायत दर्ज की गई (${complaint.complaintCode})`,
    messageEn: `Your grievance "${complaint.title}" has been registered with status: ${complaint.status}.`,
    messageHi: `आपकी शिकायत "${complaint.title}" स्थिति "${complaint.status}" के साथ दर्ज हो गई है।`
  });

  if (routingResult.assignedOfficer) {
    await sendNotification({
      recipient: routingResult.assignedOfficer,
      complaint: complaint._id,
      type: 'DEPARTMENT_ASSIGNED',
      titleEn: `New Assigned Grievance (${complaint.complaintCode})`,
      titleHi: `नई शिकायत आवंटित (${complaint.complaintCode})`,
      messageEn: `A new ${data.categorySlug} complaint has been routed to your desk in ${districtDoc.nameEn}.`,
      messageHi: `${districtDoc.nameEn} में एक नई शिकायत आपके विभाग को आवंटित की गई है।`
    });
  } else if (routingResult.needsAdminVerification) {
    const localAdmins = await User.find({
      role: 'LOCAL_ADMIN',
      isActive: true,
      'jurisdiction.district': loc.district
    }).select('_id');

    for (const admin of localAdmins) {
      await sendNotification({
        recipient: admin._id,
        complaint: complaint._id,
        type: 'SYSTEM',
        titleEn: `Routing Verification Required (${complaint.complaintCode})`,
        messageEn: `Complaint "${complaint.title}" requires department verification (${routingResult.confidenceLevel} confidence).`
      });
    }
  }

  await recordAuditLog({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'COMPLAINT_CREATED',
    resourceType: 'Complaint',
    resourceId: complaint._id,
    jurisdictionDistrict: loc.district,
    metadata: {
      complaintCode: complaint.complaintCode,
      confidenceLevel: routingResult.confidenceLevel,
      needsAdminVerification: routingResult.needsAdminVerification
    },
    ipAddress: req.ip
  });

  emitComplaintUpdate(complaint);

  const hydrated = await Complaint.findById(complaint._id)
    .populate('location.state', 'nameEn nameHi lgdCode')
    .populate('location.district', 'nameEn nameHi lgdCode')
    .populate('location.urbanLocalBody', 'nameEn nameHi ulbType')
    .populate('location.ward', 'wardNumber nameEn nameHi')
    .populate('location.subDistrict', 'nameEn nameHi')
    .populate('location.block', 'nameEn nameHi')
    .populate('location.gramPanchayat', 'nameEn nameHi')
    .populate('location.village', 'nameEn nameHi')
    .populate('routing.department', 'code nameEn nameHi')
    .populate('routing.localAuthority', 'code nameEn nameHi officialPortalUrl helpline');

  res.status(201).json({
    success: true,
    data: serializeComplaint(hydrated, req.user),
    potentialDuplicates
  });
});

export const listComplaints = asyncHandler(async (req, res) => {
  const {
    stateId,
    districtId,
    areaType,
    category,
    status,
    q,
    sort = 'recent',
    lat,
    lng,
    radiusKm = 5,
    page = 1,
    limit = 20
  } = req.query;

  const filter = { isPublic: true };
  if (stateId) filter['location.state'] = stateId;
  if (districtId) filter['location.district'] = districtId;
  if (areaType && ['URBAN', 'RURAL'].includes(areaType)) filter['location.areaType'] = areaType;
  if (category) filter.categorySlug = String(category).toLowerCase();
  if (status) filter.status = status;

  if (q && String(q).trim()) {
    const regex = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { description: regex }, { complaintCode: regex }, { 'location.address': regex }];
  }

  if (lat && lng && !Number.isNaN(Number(lat)) && !Number.isNaN(Number(lng))) {
    filter['location.coordinates'] = {
      $geoWithin: {
        $centerSphere: [[Number(lng), Number(lat)], Number(radiusKm) / 6378.1]
      }
    };
  }

  let sortSpec = { createdAt: -1 };
  if (sort === 'upvotes') sortSpec = { upvoteCount: -1, createdAt: -1 };
  else if (sort === 'priority') sortSpec = { 'priority.priorityScore': -1, createdAt: -1 };

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Complaint.find(filter)
      .populate('citizen', 'name')
      .populate('location.state', 'nameEn nameHi lgdCode')
      .populate('location.district', 'nameEn nameHi lgdCode')
      .populate('location.urbanLocalBody', 'nameEn ulbType')
      .populate('location.ward', 'wardNumber nameEn')
      .populate('location.block', 'nameEn')
      .populate('location.gramPanchayat', 'nameEn')
      .populate('routing.department', 'code nameEn nameHi')
      .populate('routing.localAuthority', 'code nameEn nameHi')
      .sort(sortSpec)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Complaint.countDocuments(filter)
  ]);

  let votedIds = new Set();
  if (req.user && items.length > 0) {
    const votes = await ComplaintVote.find({
      user: req.user._id,
      complaint: { $in: items.map((c) => c._id) }
    })
      .select('complaint')
      .lean();
    votedIds = new Set(votes.map((v) => String(v.complaint)));
  }

  const serialized = items.map((item) => ({
    ...serializeComplaint(item, req.user),
    hasVoted: votedIds.has(String(item._id))
  }));

  res.json({
    success: true,
    data: serialized,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum)
    }
  });
});

export const getMapComplaints = asyncHandler(async (req, res) => {
  const { stateId, districtId, category, status } = req.query;
  const filter = { isPublic: true };
  if (stateId) filter['location.state'] = stateId;
  if (districtId) filter['location.district'] = districtId;
  if (category) filter.categorySlug = String(category).toLowerCase();
  if (status) filter.status = status;

  const markers = await Complaint.find(filter)
    .select(
      'complaintCode title categorySlug status upvoteCount location.coordinates location.areaType location.address location.district location.state routing.confidenceLevel isDemoData createdAt'
    )
    .populate('location.state', 'nameEn')
    .populate('location.district', 'nameEn')
    .populate('routing.localAuthority', 'nameEn')
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();

  res.json({ success: true, data: markers });
});

export const getMyComplaints = asyncHandler(async (req, res) => {
  const complaints = await Complaint.find({ citizen: req.user._id })
    .populate('location.state', 'nameEn nameHi')
    .populate('location.district', 'nameEn nameHi')
    .populate('routing.department', 'nameEn nameHi')
    .populate('routing.localAuthority', 'nameEn nameHi')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, data: complaints });
});

export const getComplaintById = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id)
    .populate('citizen', 'name email phone')
    .populate('location.state', 'nameEn nameHi lgdCode')
    .populate('location.district', 'nameEn nameHi lgdCode')
    .populate('location.urbanLocalBody', 'nameEn nameHi ulbType')
    .populate('location.ward', 'wardNumber nameEn nameHi')
    .populate('location.subDistrict', 'nameEn nameHi')
    .populate('location.block', 'nameEn nameHi')
    .populate('location.gramPanchayat', 'nameEn nameHi')
    .populate('location.village', 'nameEn nameHi')
    .populate('routing.department', 'code nameEn nameHi')
    .populate('routing.localAuthority', 'code nameEn nameHi officialPortalUrl helpline')
    .populate('routing.assignedOfficer', 'name')
    .populate('potentialDuplicates.complaint', 'complaintCode title status');

  if (!complaint) throw new AppError('Complaint not found', 404);

  if (!complaint.isPublic) {
    const isOwner = req.user && String(req.user._id) === String(complaint.citizen?._id || complaint.citizen);
    const hasAccess =
      isOwner ||
      hasJurisdictionAccess(req.user, {
        state: complaint.location.state?._id || complaint.location.state,
        district: complaint.location.district?._id || complaint.location.district,
        localAuthority: complaint.routing?.localAuthority?._id || complaint.routing?.localAuthority,
        assignedOfficer: complaint.routing?.assignedOfficer?._id || complaint.routing?.assignedOfficer
      });
    if (!hasAccess) {
      throw new AppError('Forbidden: you do not have access to this private complaint', 403);
    }
  }

  const [updates, feedback, hasVoted] = await Promise.all([
    ComplaintUpdate.find({ complaint: complaint._id })
      .populate('actor', 'name role')
      .sort({ createdAt: 1 })
      .lean(),
    Feedback.find({ complaint: complaint._id }).sort({ createdAt: -1 }).lean(),
    req.user
      ? ComplaintVote.exists({ complaint: complaint._id, user: req.user._id })
      : Promise.resolve(false)
  ]);

  res.json({
    success: true,
    data: {
      complaint: {
        ...serializeComplaint(complaint, req.user),
        hasVoted: Boolean(hasVoted)
      },
      timeline: updates,
      feedback
    }
  });
});

export const upvoteComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) throw new AppError('Complaint not found', 404);

  const existingVote = await ComplaintVote.findOne({
    complaint: complaint._id,
    user: req.user._id
  });

  if (existingVote) {
    throw new AppError('You have already upvoted this complaint', 409);
  }

  await ComplaintVote.create({ complaint: complaint._id, user: req.user._id });

  const category = await ComplaintCategory.findOne({ slug: complaint.categorySlug }).lean();
  complaint.upvoteCount += 1;
  const priorityInfo = computeSuggestedPriority({
    urgencyWeight: category?.defaultUrgencyWeight || 2,
    upvoteCount: complaint.upvoteCount,
    description: complaint.description
  });
  complaint.priority.suggestedPriority = priorityInfo.suggestedPriority;
  complaint.priority.priorityScore = priorityInfo.priorityScore;
  await complaint.save();

  res.json({
    success: true,
    data: {
      upvoteCount: complaint.upvoteCount,
      hasVoted: true,
      suggestedPriority: complaint.priority.suggestedPriority
    }
  });
});

export const removeUpvote = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) throw new AppError('Complaint not found', 404);

  const deleted = await ComplaintVote.findOneAndDelete({
    complaint: complaint._id,
    user: req.user._id
  });

  if (!deleted) {
    throw new AppError('You have not upvoted this complaint', 404);
  }

  const category = await ComplaintCategory.findOne({ slug: complaint.categorySlug }).lean();
  complaint.upvoteCount = Math.max(0, complaint.upvoteCount - 1);
  const priorityInfo = computeSuggestedPriority({
    urgencyWeight: category?.defaultUrgencyWeight || 2,
    upvoteCount: complaint.upvoteCount,
    description: complaint.description
  });
  complaint.priority.suggestedPriority = priorityInfo.suggestedPriority;
  complaint.priority.priorityScore = priorityInfo.priorityScore;
  await complaint.save();

  res.json({
    success: true,
    data: {
      upvoteCount: complaint.upvoteCount,
      hasVoted: false,
      suggestedPriority: complaint.priority.suggestedPriority
    }
  });
});

export const getOfficerAssignedComplaints = asyncHandler(async (req, res) => {
  const { status, overdueOnly } = req.query;
  const filter = {};

  if (req.user.role === 'DEPARTMENT_OFFICER') {
    if (req.user.jurisdiction?.district) {
      filter['location.district'] = req.user.jurisdiction.district;
    }
    const orConditions = [{ 'routing.assignedOfficer': req.user._id }];
    if (req.user.jurisdiction?.localAuthority) {
      orConditions.push({ 'routing.localAuthority': req.user.jurisdiction.localAuthority });
    }
    filter.$or = orConditions;
  } else if (req.user.role === 'LOCAL_ADMIN' && req.user.jurisdiction?.district) {
    filter['location.district'] = req.user.jurisdiction.district;
  }

  if (status) filter.status = status;
  if (overdueOnly === 'true') filter['sla.isOverdue'] = true;

  const complaints = await Complaint.find(filter)
    .populate('citizen', 'name phone')
    .populate('location.state', 'nameEn')
    .populate('location.district', 'nameEn')
    .populate('location.urbanLocalBody', 'nameEn')
    .populate('location.ward', 'wardNumber nameEn')
    .populate('location.gramPanchayat', 'nameEn')
    .populate('routing.department', 'nameEn')
    .populate('routing.localAuthority', 'nameEn')
    .populate('routing.assignedOfficer', 'name email')
    .sort({ 'sla.isOverdue': -1, createdAt: -1 })
    .lean();

  res.json({ success: true, data: complaints });
});

export const acceptAssignment = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) throw new AppError('Complaint not found', 404);

  const authorized = hasJurisdictionAccess(req.user, {
    state: complaint.location.state,
    district: complaint.location.district,
    localAuthority: complaint.routing?.localAuthority,
    assignedOfficer: complaint.routing?.assignedOfficer
  });

  if (!authorized) {
    throw new AppError('Forbidden: complaint is outside your department or district jurisdiction', 403);
  }

  const previousStatus = complaint.status;
  complaint.status = 'Accepted';
  complaint.routing.assignedOfficer = req.user._id;
  complaint.routing.acceptedAt = new Date();
  await complaint.save();

  await ComplaintUpdate.create({
    complaint: complaint._id,
    actor: req.user._id,
    actorRole: req.user.role,
    actionType: 'ACCEPTED',
    previousStatus,
    newStatus: 'Accepted',
    remark: req.body.remark || `Assignment accepted by ${req.user.name}.`
  });

  await sendNotification({
    recipient: complaint.citizen,
    complaint: complaint._id,
    type: 'OFFICER_ACCEPTED',
    titleEn: `Officer Accepted Grievance (${complaint.complaintCode})`,
    titleHi: `अधिकारी ने शिकायत स्वीकार की (${complaint.complaintCode})`,
    messageEn: `${req.user.name} has accepted your complaint for resolution.`,
    messageHi: `${req.user.name} ने आपकी शिकायत पर कार्रवाई शुरू करने के लिए स्वीकार किया है।`
  });

  emitComplaintUpdate(complaint);
  res.json({ success: true, data: complaint });
});

export const updateComplaintStatus = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) throw new AppError('Complaint not found', 404);

  const authorized = hasJurisdictionAccess(req.user, {
    state: complaint.location.state,
    district: complaint.location.district,
    localAuthority: complaint.routing?.localAuthority,
    assignedOfficer: complaint.routing?.assignedOfficer
  });

  if (!authorized) {
    throw new AppError('Forbidden: complaint is outside your department or district jurisdiction', 403);
  }

  const { status, remark, officialPriority } = req.body;
  const previousStatus = complaint.status;

  const evidencePhotos = [];
  if (Array.isArray(req.files)) {
    for (const file of req.files) {
      evidencePhotos.push(await storeMediaFile(file, 'jansamasya/evidence'));
    }
  }

  complaint.status = status;
  if (officialPriority) {
    complaint.priority.officialPriority = officialPriority;
  }
  if (status === 'Resolved') {
    complaint.resolvedAt = new Date();
    complaint.sla.isOverdue = false;
    await Escalation.updateMany(
      { complaint: complaint._id, status: { $in: ['OPEN', 'REASSIGNED'] } },
      { $set: { status: 'RESOLVED', resolvedAt: new Date() } }
    );
  }
  await complaint.save();

  await ComplaintUpdate.create({
    complaint: complaint._id,
    actor: req.user._id,
    actorRole: req.user.role,
    actionType: status === 'Resolved' ? 'STATUS_CHANGED' : evidencePhotos.length ? 'EVIDENCE_UPLOADED' : 'STATUS_CHANGED',
    previousStatus,
    newStatus: status,
    remark,
    evidencePhotos
  });

  await sendNotification({
    recipient: complaint.citizen,
    complaint: complaint._id,
    type: status === 'Resolved' ? 'RESOLUTION_SUBMITTED' : 'STATUS_CHANGED',
    titleEn: `Status Updated: ${status} (${complaint.complaintCode})`,
    titleHi: `स्थिति अपडेट: ${status} (${complaint.complaintCode})`,
    messageEn: remark,
    messageHi: remark
  });

  await recordAuditLog({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'COMPLAINT_STATUS_UPDATED',
    resourceType: 'Complaint',
    resourceId: complaint._id,
    jurisdictionDistrict: complaint.location.district,
    metadata: { previousStatus, newStatus: status },
    ipAddress: req.ip
  });

  emitComplaintUpdate(complaint);
  res.json({ success: true, data: complaint });
});

export const verifyAndAssignRouting = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) throw new AppError('Complaint not found', 404);

  if (
    req.user.role === 'LOCAL_ADMIN' &&
    !hasJurisdictionAccess(req.user, {
      state: complaint.location.state,
      district: complaint.location.district
    })
  ) {
    throw new AppError('Forbidden: complaint is outside your district jurisdiction', 403);
  }

  const { departmentId, localAuthorityId, assignedOfficerId, remark } = req.body;
  const previousStatus = complaint.status;

  complaint.routing.department = departmentId;
  complaint.routing.localAuthority = localAuthorityId;
  complaint.routing.needsAdminVerification = false;
  complaint.routing.confidenceLevel = 'HIGH';
  complaint.routing.routingReason =
    remark || `Verified and routed by administrator (${req.user.name}).`;

  if (assignedOfficerId) {
    const officer = await User.findById(assignedOfficerId);
    if (!officer || officer.role !== 'DEPARTMENT_OFFICER') {
      throw new AppError('Assigned officer must be a valid DEPARTMENT_OFFICER', 400);
    }
    complaint.routing.assignedOfficer = officer._id;
    complaint.routing.assignedAt = new Date();
    complaint.status = 'Assigned';
  } else {
    complaint.status = 'Under Review';
  }

  await complaint.save();

  await ComplaintUpdate.create({
    complaint: complaint._id,
    actor: req.user._id,
    actorRole: req.user.role,
    actionType: 'ROUTING_VERIFIED',
    previousStatus,
    newStatus: complaint.status,
    remark: complaint.routing.routingReason
  });

  if (complaint.routing.assignedOfficer) {
    await sendNotification({
      recipient: complaint.routing.assignedOfficer,
      complaint: complaint._id,
      type: 'DEPARTMENT_ASSIGNED',
      titleEn: `Verified Complaint Assigned (${complaint.complaintCode})`,
      messageEn: `Administrator verified routing and assigned "${complaint.title}" to you.`
    });
  }

  await sendNotification({
    recipient: complaint.citizen,
    complaint: complaint._id,
    type: 'DEPARTMENT_ASSIGNED',
    titleEn: `Department Verified (${complaint.complaintCode})`,
    messageEn: `Your complaint has been verified and routed to the responsible authority.`
  });

  await recordAuditLog({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'COMPLAINT_ROUTING_VERIFIED',
    resourceType: 'Complaint',
    resourceId: complaint._id,
    jurisdictionDistrict: complaint.location.district,
    metadata: { departmentId, localAuthorityId, assignedOfficerId },
    ipAddress: req.ip
  });

  emitComplaintUpdate(complaint);
  res.json({ success: true, data: complaint });
});

export const mergeDuplicateComplaint = asyncHandler(async (req, res) => {
  const { primaryComplaintId, remark } = req.body;
  if (!primaryComplaintId) throw new AppError('primaryComplaintId is required', 400);

  const [duplicate, primary] = await Promise.all([
    Complaint.findById(req.params.id),
    Complaint.findById(primaryComplaintId)
  ]);

  if (!duplicate || !primary) throw new AppError('Complaint not found', 404);
  if (String(duplicate._id) === String(primary._id)) {
    throw new AppError('Cannot merge a complaint into itself', 400);
  }

  if (
    req.user.role === 'LOCAL_ADMIN' &&
    !hasJurisdictionAccess(req.user, {
      state: duplicate.location.state,
      district: duplicate.location.district
    })
  ) {
    throw new AppError('Forbidden: complaint outside your jurisdiction', 403);
  }

  const prevStatus = duplicate.status;
  duplicate.duplicateOf = primary._id;
  duplicate.status = 'Under Review';
  await duplicate.save();

  if (!primary.mergedDuplicates.some((id) => String(id) === String(duplicate._id))) {
    primary.mergedDuplicates.push(duplicate._id);
    await primary.save();
  }

  await ComplaintUpdate.create([
    {
      complaint: duplicate._id,
      actor: req.user._id,
      actorRole: req.user.role,
      actionType: 'MERGED_DUPLICATE',
      previousStatus: prevStatus,
      newStatus: duplicate.status,
      remark: remark || `Linked as duplicate of primary complaint ${primary.complaintCode}.`
    },
    {
      complaint: primary._id,
      actor: req.user._id,
      actorRole: req.user.role,
      actionType: 'MERGED_DUPLICATE',
      remark: `Duplicate report ${duplicate.complaintCode} linked to this primary issue.`
    }
  ]);

  await recordAuditLog({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'COMPLAINT_MERGED_DUPLICATE',
    resourceType: 'Complaint',
    resourceId: duplicate._id,
    jurisdictionDistrict: duplicate.location.district,
    metadata: { primaryComplaintId: primary._id },
    ipAddress: req.ip
  });

  res.json({ success: true, data: { duplicate, primary } });
});

export const submitFeedback = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) throw new AppError('Complaint not found', 404);

  if (String(complaint.citizen) !== String(req.user._id)) {
    throw new AppError('Only the reporting citizen can submit resolution feedback', 403);
  }

  if (complaint.status !== 'Resolved') {
    throw new AppError('Feedback can only be submitted after complaint is Resolved', 400);
  }

  const { rating, comment, resolvedToSatisfaction, reopen } = req.body;
  const feedback = await Feedback.create({
    complaint: complaint._id,
    citizen: req.user._id,
    rating,
    comment,
    resolvedToSatisfaction,
    reopened: Boolean(reopen)
  });

  const previousStatus = complaint.status;
  if (reopen) {
    complaint.status = 'Reopened';
    complaint.resolvedAt = null;
    await complaint.save();
  }

  await ComplaintUpdate.create({
    complaint: complaint._id,
    actor: req.user._id,
    actorRole: req.user.role,
    actionType: reopen ? 'REOPENED' : 'FEEDBACK_SUBMITTED',
    previousStatus,
    newStatus: complaint.status,
    remark: reopen
      ? `Citizen reopened complaint (Rating: ${rating}/5). ${comment}`
      : `Citizen feedback recorded (Rating: ${rating}/5). ${comment}`
  });

  if (complaint.routing?.assignedOfficer) {
    await sendNotification({
      recipient: complaint.routing.assignedOfficer,
      complaint: complaint._id,
      type: 'CITIZEN_FEEDBACK',
      titleEn: reopen
        ? `Complaint Reopened (${complaint.complaintCode})`
        : `Citizen Feedback Received (${complaint.complaintCode})`,
      messageEn: `Citizen rated resolution ${rating}/5${reopen ? ' and requested reopening' : ''}.`
    });
  }

  emitComplaintUpdate(complaint);
  res.status(201).json({ success: true, data: { feedback, complaintStatus: complaint.status } });
});
