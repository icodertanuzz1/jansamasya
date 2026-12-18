import EscalationPolicy from '../models/EscalationPolicy.js';
import Escalation from '../models/Escalation.js';
import Complaint from '../models/Complaint.js';
import ComplaintUpdate from '../models/ComplaintUpdate.js';
import User from '../models/User.js';
import { sendNotification, emitComplaintUpdate } from './notificationService.js';
import { recordAuditLog } from '../utils/audit.js';

/**
 * Resolves the most specific SLA / escalation policy for a complaint.
 * Distinguishes internal project targets from statutory/charter deadlines.
 */
export async function resolveEscalationPolicy({ stateId, districtId, departmentId, categorySlug }) {
  const policies = await EscalationPolicy.find({
    isActive: true,
    $or: [{ state: stateId }, { state: null }],
    $and: [
      { $or: [{ district: districtId }, { district: null }] },
      { $or: [{ department: departmentId }, { department: null }] },
      { $or: [{ categorySlug }, { categorySlug: null }] }
    ]
  }).lean();

  if (policies.length === 0) {
    return {
      policyId: null,
      targetHours: 360, // 15-day configurable default target
      isInternalTarget: true,
      statutoryBasis: 'Default internal JanSamasya project target (15 days)'
    };
  }

  const scored = policies
    .map((p) => {
      let score = 0;
      if (p.district) score += 40;
      if (p.state) score += 20;
      if (p.department) score += 15;
      if (p.categorySlug) score += 10;
      return { p, score };
    })
    .sort((a, b) => b.score - a.score);

  const chosen = scored[0].p;
  return {
    policyId: chosen._id,
    targetHours: chosen.targetHours,
    isInternalTarget: chosen.isInternalTarget,
    statutoryBasis: chosen.statutoryBasis
  };
}

/**
 * Evaluates all active complaints whose SLA dueAt has passed and triggers escalation.
 */
export async function runEscalationSweep(now = new Date()) {
  const overdueComplaints = await Complaint.find({
    status: { $nin: ['Resolved', 'Rejected', 'Escalated'] },
    'sla.dueAt': { $lt: now },
    'sla.isOverdue': false
  });

  const escalatedResults = [];

  for (const complaint of overdueComplaints) {
    const previousStatus = complaint.status;
    const overdueHours = Math.max(
      1,
      Math.round((now.getTime() - new Date(complaint.sla.dueAt).getTime()) / (1000 * 60 * 60))
    );

    const districtAdmin = await User.findOne({
      role: 'LOCAL_ADMIN',
      isActive: true,
      'jurisdiction.district': complaint.location.district
    }).select('_id');

    const superAdmin = !districtAdmin
      ? await User.findOne({ role: 'SUPER_ADMIN', isActive: true }).select('_id')
      : null;

    const supervisorId = districtAdmin?._id || superAdmin?._id || null;

    complaint.sla.isOverdue = true;
    complaint.sla.escalatedAt = now;
    complaint.status = 'Escalated';
    await complaint.save();

    const escalation = await Escalation.create({
      complaint: complaint._id,
      policy: complaint.sla.policyId || undefined,
      fromOfficer: complaint.routing?.assignedOfficer || undefined,
      escalatedToAdmin: supervisorId || undefined,
      district: complaint.location.district,
      reason: `Exceeded configurable resolution target (${complaint.sla.targetHours}h) by ${overdueHours}h`,
      overdueHours,
      status: 'OPEN'
    });

    await ComplaintUpdate.create({
      complaint: complaint._id,
      actor: supervisorId || complaint.citizen,
      actorRole: 'SYSTEM',
      actionType: 'ESCALATED',
      previousStatus,
      newStatus: 'Escalated',
      remark: `Automatic escalation triggered: overdue by ${overdueHours} hour(s).`
    });

    if (complaint.routing?.assignedOfficer) {
      await sendNotification({
        recipient: complaint.routing.assignedOfficer,
        complaint: complaint._id,
        type: 'ESCALATION',
        titleEn: `Overdue Complaint Escalated (${complaint.complaintCode})`,
        titleHi: `विलंबित शिकायत एस्केलेट हुई (${complaint.complaintCode})`,
        messageEn: `Complaint "${complaint.title}" exceeded its SLA target by ${overdueHours} hours and has been escalated.`,
        messageHi: `शिकायत "${complaint.title}" निर्धारित समय सीमा से ${overdueHours} घंटे अधिक लंबित है।`
      });
    }

    if (supervisorId) {
      await sendNotification({
        recipient: supervisorId,
        complaint: complaint._id,
        type: 'ESCALATION',
        titleEn: `Escalation Alert: ${complaint.complaintCode}`,
        titleHi: `एस्केलेशन अलर्ट: ${complaint.complaintCode}`,
        messageEn: `Complaint "${complaint.title}" is overdue by ${overdueHours} hours and requires administrator review.`,
        messageHi: `शिकायत "${complaint.title}" ${overdueHours} घंटे से अधिक समय से लंबित है।`
      });
    }

    await sendNotification({
      recipient: complaint.citizen,
      complaint: complaint._id,
      type: 'ESCALATION',
      titleEn: `Complaint Escalated (${complaint.complaintCode})`,
      titleHi: `आपकी शिकायत उच्च अधिकारी को भेजी गई (${complaint.complaintCode})`,
      messageEn: `Your complaint has exceeded the target timeline and has been escalated to the district supervisor.`,
      messageHi: `आपकी शिकायत निर्धारित समय से अधिक लंबित होने के कारण उच्च स्तर पर एस्केलेट की गई है।`
    });

    await recordAuditLog({
      actorRole: 'SYSTEM',
      action: 'COMPLAINT_AUTO_ESCALATED',
      resourceType: 'Complaint',
      resourceId: complaint._id,
      jurisdictionDistrict: complaint.location.district,
      metadata: { escalationId: escalation._id, overdueHours }
    });

    emitComplaintUpdate(complaint);
    escalatedResults.push(escalation);
  }

  return escalatedResults;
}
