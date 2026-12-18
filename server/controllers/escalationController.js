import Escalation from '../models/Escalation.js';
import Complaint from '../models/Complaint.js';
import ComplaintUpdate from '../models/ComplaintUpdate.js';
import User from '../models/User.js';
import { runEscalationSweep } from '../services/escalationService.js';
import { sendNotification, emitComplaintUpdate } from '../services/notificationService.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { hasJurisdictionAccess } from '../middleware/auth.js';
import { recordAuditLog } from '../utils/audit.js';

export const listEscalations = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'LOCAL_ADMIN' && req.user.jurisdiction?.district) {
    filter.district = req.user.jurisdiction.district;
  }
  if (req.query.status) filter.status = req.query.status;

  const escalations = await Escalation.find(filter)
    .populate({
      path: 'complaint',
      select: 'complaintCode title status categorySlug location routing sla upvoteCount'
    })
    .populate('fromOfficer', 'name email')
    .populate('escalatedToAdmin', 'name email')
    .populate('reassignedTo', 'name email')
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  res.json({ success: true, data: escalations });
});

export const triggerEscalationCheck = asyncHandler(async (_req, res) => {
  const created = await runEscalationSweep();
  res.json({
    success: true,
    escalatedCount: created.length,
    data: created
  });
});

export const reassignEscalatedComplaint = asyncHandler(async (req, res) => {
  const { officerId, remark } = req.body;
  const escalation = await Escalation.findById(req.params.id);
  if (!escalation) throw new AppError('Escalation record not found', 404);

  const complaint = await Complaint.findById(escalation.complaint);
  if (!complaint) throw new AppError('Complaint not found', 404);

  if (
    req.user.role === 'LOCAL_ADMIN' &&
    !hasJurisdictionAccess(req.user, {
      state: complaint.location.state,
      district: complaint.location.district
    })
  ) {
    throw new AppError('Forbidden: complaint outside your jurisdiction', 403);
  }

  const officer = await User.findById(officerId);
  if (!officer || officer.role !== 'DEPARTMENT_OFFICER') {
    throw new AppError('Target user must be an active DEPARTMENT_OFFICER', 400);
  }

  const previousStatus = complaint.status;
  complaint.routing.assignedOfficer = officer._id;
  complaint.routing.assignedAt = new Date();
  complaint.status = 'Assigned';
  await complaint.save();

  escalation.status = 'REASSIGNED';
  escalation.reassignedTo = officer._id;
  await escalation.save();

  await ComplaintUpdate.create({
    complaint: complaint._id,
    actor: req.user._id,
    actorRole: req.user.role,
    actionType: 'ASSIGNED',
    previousStatus,
    newStatus: 'Assigned',
    remark: remark || `Escalated case reassigned to officer ${officer.name}`
  });

  await sendNotification({
    recipient: officer._id,
    complaint: complaint._id,
    type: 'DEPARTMENT_ASSIGNED',
    titleEn: `Escalated Case Assigned (${complaint.complaintCode})`,
    messageEn: `Escalated complaint "${complaint.title}" has been assigned to you.`
  });

  await recordAuditLog({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'ESCALATION_REASSIGNED',
    resourceType: 'Escalation',
    resourceId: escalation._id,
    jurisdictionDistrict: complaint.location.district,
    metadata: { assignedOfficer: officer._id },
    ipAddress: req.ip
  });

  emitComplaintUpdate(complaint);
  res.json({ success: true, data: { escalation, complaint } });
});
