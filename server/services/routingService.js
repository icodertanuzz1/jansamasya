import DepartmentRoutingRule from '../models/DepartmentRoutingRule.js';
import ComplaintCategory from '../models/ComplaintCategory.js';
import User from '../models/User.js';

/**
 * Evaluates DepartmentRoutingRules for a complaint's administrative location,
 * area type, category, and infrastructure ownership.
 *
 * Confidence Policy:
 * - HIGH: Verified rule with specific jurisdiction & ownership match.
 * - MEDIUM: Likely department identified, but asset ownership or sub-jurisdiction needs confirmation.
 * - LOW: Insufficient rule coverage or UNKNOWN ownership on ambiguous infrastructure -> route to Local Admin verification queue.
 */
export async function evaluateDepartmentRouting({
  stateId,
  districtId,
  areaType,
  urbanLocalBodyId = null,
  blockId = null,
  categorySlug,
  subcategorySlug = null,
  infrastructureOwnership = 'UNKNOWN'
}) {
  const category = await ComplaintCategory.findOne({ slug: categorySlug }).lean();

  // If category explicitly requires ownership clarification and citizen selected UNKNOWN,
  // check if there is an explicit UNKNOWN->LOW rule or safely escalate to Local Admin verification.
  const rules = await DepartmentRoutingRule.find({
    state: stateId,
    areaType: { $in: [areaType, 'BOTH'] },
    categorySlug: String(categorySlug).toLowerCase(),
    isActive: true,
    verificationStatus: 'APPROVED',
    $or: [{ district: districtId }, { district: null }]
  })
    .populate('department', 'code nameEn nameHi')
    .populate('localAuthority', 'code nameEn nameHi officialPortalUrl helpline')
    .lean();

  const scoredRules = rules
    .filter((rule) => {
      if (rule.urbanLocalBody && String(rule.urbanLocalBody) !== String(urbanLocalBodyId || '')) {
        return false;
      }
      if (rule.block && String(rule.block) !== String(blockId || '')) {
        return false;
      }
      if (rule.subcategorySlug && rule.subcategorySlug !== (subcategorySlug || '').toLowerCase()) {
        return false;
      }
      if (
        rule.infrastructureOwnership !== 'DEFAULT' &&
        rule.infrastructureOwnership !== infrastructureOwnership
      ) {
        return false;
      }
      return true;
    })
    .map((rule) => {
      let score = 0;
      if (rule.district && String(rule.district) === String(districtId)) score += 30;
      if (rule.urbanLocalBody && String(rule.urbanLocalBody) === String(urbanLocalBodyId)) score += 20;
      if (rule.block && String(rule.block) === String(blockId)) score += 20;
      if (rule.areaType === areaType) score += 10;
      if (rule.subcategorySlug) score += 10;
      if (rule.infrastructureOwnership === infrastructureOwnership && infrastructureOwnership !== 'DEFAULT') {
        score += 25;
      } else if (rule.infrastructureOwnership === 'DEFAULT') {
        score += 5;
      }
      return { rule, score };
    })
    .sort((a, b) => b.score - a.score || a.rule.priorityOrder - b.rule.priorityOrder);

  // Ambiguous ownership guard: if category requires ownership clarification and user didn't specify it
  if (
    category?.requiresOwnershipClarification &&
    (!infrastructureOwnership || infrastructureOwnership === 'UNKNOWN')
  ) {
    return {
      department: null,
      localAuthority: null,
      ruleUsed: null,
      confidenceLevel: 'LOW',
      needsAdminVerification: true,
      assignedOfficer: null,
      initialStatus: 'Department Verification Required',
      routingReason:
        'Infrastructure ownership is marked as unknown for a multi-agency category; routed to Local Administrator for verification.'
    };
  }

  if (scoredRules.length === 0) {
    return {
      department: null,
      localAuthority: null,
      ruleUsed: null,
      confidenceLevel: 'LOW',
      needsAdminVerification: true,
      assignedOfficer: null,
      initialStatus: 'Department Verification Required',
      routingReason:
        'No verified jurisdiction routing rule matched this location and category; queued for Local Administrator verification.'
    };
  }

  const best = scoredRules[0].rule;

  if (best.confidenceLevel === 'LOW') {
    return {
      department: best.department?._id || best.department,
      localAuthority: best.localAuthority?._id || best.localAuthority,
      ruleUsed: best._id,
      confidenceLevel: 'LOW',
      needsAdminVerification: true,
      assignedOfficer: null,
      initialStatus: 'Department Verification Required',
      routingReason: best.notes || 'Rule confidence is LOW; routed to Local Administrator for verification.'
    };
  }

  // Locate an active officer matching the localAuthority & district
  const officer = await User.findOne({
    role: 'DEPARTMENT_OFFICER',
    isActive: true,
    'jurisdiction.district': districtId,
    'jurisdiction.localAuthority': best.localAuthority?._id || best.localAuthority
  })
    .select('_id name')
    .lean();

  const needsAdminVerification = best.confidenceLevel === 'MEDIUM';

  return {
    department: best.department?._id || best.department,
    localAuthority: best.localAuthority?._id || best.localAuthority,
    departmentDetails: best.department,
    localAuthorityDetails: best.localAuthority,
    ruleUsed: best._id,
    confidenceLevel: best.confidenceLevel,
    needsAdminVerification,
    assignedOfficer: officer?._id || null,
    initialStatus: officer ? 'Assigned' : 'Under Review',
    routingReason:
      best.notes ||
      `Matched verified rule (${best.confidenceLevel} confidence) via ${best.localAuthority?.nameEn || 'local authority'}.`
  };
}
