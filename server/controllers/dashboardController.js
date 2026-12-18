import Complaint from '../models/Complaint.js';
import Notification from '../models/Notification.js';
import Escalation from '../models/Escalation.js';
import DataImportLog from '../models/DataImportLog.js';
import DepartmentRoutingRule from '../models/DepartmentRoutingRule.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/errors.js';

export const getPublicDashboard = asyncHandler(async (req, res) => {
  const { includeDemo = 'true', stateId, districtId } = req.query;
  const match = { isPublic: true };
  if (includeDemo === 'false') match.isDemoData = false;
  if (stateId) match['location.state'] = stateId;
  if (districtId) match['location.district'] = districtId;

  const [
    totalComplaints,
    realComplaints,
    demoComplaints,
    resolvedComplaints,
    escalatedComplaints,
    byCategory,
    byState,
    byDistrict,
    recentReports
  ] = await Promise.all([
    Complaint.countDocuments(match),
    Complaint.countDocuments({ ...match, isDemoData: false }),
    Complaint.countDocuments({ ...match, isDemoData: true }),
    Complaint.countDocuments({ ...match, status: 'Resolved' }),
    Complaint.countDocuments({ ...match, status: 'Escalated' }),
    Complaint.aggregate([
      { $match: match },
      { $group: { _id: '$categorySlug', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]),
    Complaint.aggregate([
      { $match: match },
      { $group: { _id: '$location.state', count: { $sum: 1 } } },
      {
        $lookup: {
          from: 'states',
          localField: '_id',
          foreignField: '_id',
          as: 'state'
        }
      },
      { $unwind: { path: '$state', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          nameEn: { $ifNull: ['$state.nameEn', 'Unknown'] },
          lgdCode: '$state.lgdCode',
          count: 1
        }
      },
      { $sort: { count: -1 } }
    ]),
    Complaint.aggregate([
      { $match: match },
      { $group: { _id: '$location.district', count: { $sum: 1 } } },
      {
        $lookup: {
          from: 'districts',
          localField: '_id',
          foreignField: '_id',
          as: 'district'
        }
      },
      { $unwind: { path: '$district', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          nameEn: { $ifNull: ['$district.nameEn', 'Unknown'] },
          lgdCode: '$district.lgdCode',
          count: 1
        }
      },
      { $sort: { count: -1 } },
      { $limit: 15 }
    ]),
    Complaint.find(match)
      .select('complaintCode title categorySlug status upvoteCount location.areaType location.district location.state isDemoData createdAt')
      .populate('location.state', 'nameEn')
      .populate('location.district', 'nameEn')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean()
  ]);

  const pendingComplaints = Math.max(0, totalComplaints - resolvedComplaints);

  res.json({
    success: true,
    data: {
      summary: {
        totalComplaints,
        realComplaints,
        demoComplaints,
        resolvedComplaints,
        pendingComplaints,
        escalatedComplaints
      },
      byCategory,
      byState,
      byDistrict,
      recentReports
    }
  });
});

export const getCitizenDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [myReports, unreadNotifications, recentNotifications] = await Promise.all([
    Complaint.find({ citizen: userId })
      .populate('location.district', 'nameEn')
      .populate('routing.localAuthority', 'nameEn')
      .sort({ createdAt: -1 })
      .lean(),
    Notification.countDocuments({ recipient: userId, isRead: false }),
    Notification.find({ recipient: userId }).sort({ createdAt: -1 }).limit(10).lean()
  ]);

  const summary = {
    total: myReports.length,
    pending: myReports.filter((c) => ['Submitted', 'Under Review', 'Department Verification Required', 'Assigned', 'Accepted'].includes(c.status)).length,
    inProgress: myReports.filter((c) => ['In Progress', 'Reopened', 'Escalated'].includes(c.status)).length,
    resolved: myReports.filter((c) => c.status === 'Resolved').length
  };

  res.json({
    success: true,
    data: {
      summary,
      myReports,
      unreadNotifications,
      recentNotifications
    }
  });
});

export const getOfficerDashboard = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'DEPARTMENT_OFFICER') {
    if (req.user.jurisdiction?.district) {
      filter['location.district'] = req.user.jurisdiction.district;
    }
    const orList = [{ 'routing.assignedOfficer': req.user._id }];
    if (req.user.jurisdiction?.localAuthority) {
      orList.push({ 'routing.localAuthority': req.user.jurisdiction.localAuthority });
    }
    filter.$or = orList;
  }

  const cases = await Complaint.find(filter)
    .populate('location.district', 'nameEn')
    .populate('routing.localAuthority', 'nameEn')
    .sort({ 'sla.isOverdue': -1, createdAt: -1 })
    .lean();

  const summary = {
    assignedTotal: cases.length,
    pendingAcceptance: cases.filter((c) => c.status === 'Assigned').length,
    activeCases: cases.filter((c) => ['Accepted', 'In Progress', 'Under Review', 'Reopened'].includes(c.status)).length,
    overdueCases: cases.filter((c) => c.sla?.isOverdue && !['Resolved', 'Rejected'].includes(c.status)).length,
    resolvedCases: cases.filter((c) => c.status === 'Resolved').length
  };

  const byCategoryMap = {};
  for (const c of cases) {
    byCategoryMap[c.categorySlug] = (byCategoryMap[c.categorySlug] || 0) + 1;
  }
  const byCategory = Object.entries(byCategoryMap).map(([categorySlug, count]) => ({ categorySlug, count }));

  res.json({
    success: true,
    data: {
      summary,
      byCategory,
      cases
    }
  });
});

export const getLocalAdminDashboard = asyncHandler(async (req, res) => {
  const match = {};
  if (req.user.role === 'LOCAL_ADMIN' && req.user.jurisdiction?.district) {
    match['location.district'] = req.user.jurisdiction.district;
  }

  const [
    totalComplaints,
    resolvedCount,
    overdueCount,
    verificationQueue,
    escalations,
    departmentPerf,
    officerPerf,
    officers
  ] = await Promise.all([
    Complaint.countDocuments(match),
    Complaint.countDocuments({ ...match, status: 'Resolved' }),
    Complaint.countDocuments({ ...match, 'sla.isOverdue': true }),
    Complaint.find({
      ...match,
      $or: [{ status: 'Department Verification Required' }, { 'routing.needsAdminVerification': true }]
    })
      .populate('location.district', 'nameEn')
      .populate('location.urbanLocalBody', 'nameEn')
      .populate('location.gramPanchayat', 'nameEn')
      .populate('routing.department', 'nameEn')
      .populate('routing.localAuthority', 'nameEn')
      .sort({ createdAt: -1 })
      .lean(),
    Escalation.find(
      req.user.jurisdiction?.district
        ? { district: req.user.jurisdiction.district, status: { $in: ['OPEN', 'REASSIGNED'] } }
        : { status: { $in: ['OPEN', 'REASSIGNED'] } }
    )
      .populate('complaint', 'complaintCode title status categorySlug sla')
      .populate('fromOfficer', 'name email')
      .sort({ createdAt: -1 })
      .lean(),
    Complaint.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$routing.department',
          total: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } },
          overdue: { $sum: { $cond: ['$sla.isOverdue', 1, 0] } }
        }
      },
      {
        $lookup: {
          from: 'departments',
          localField: '_id',
          foreignField: '_id',
          as: 'department'
        }
      },
      { $unwind: { path: '$department', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          nameEn: { $ifNull: ['$department.nameEn', 'Unassigned / Verification'] },
          total: 1,
          resolved: 1,
          overdue: 1
        }
      }
    ]),
    Complaint.aggregate([
      { $match: { ...match, 'routing.assignedOfficer': { $ne: null } } },
      {
        $group: {
          _id: '$routing.assignedOfficer',
          assigned: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } },
          overdue: { $sum: { $cond: ['$sla.isOverdue', 1, 0] } }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'officer'
        }
      },
      { $unwind: { path: '$officer', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          name: { $ifNull: ['$officer.name', 'Officer'] },
          assigned: 1,
          resolved: 1,
          overdue: 1
        }
      }
    ]),
    User.find({
      role: 'DEPARTMENT_OFFICER',
      isActive: true,
      ...(req.user.jurisdiction?.district ? { 'jurisdiction.district': req.user.jurisdiction.district } : {})
    })
      .select('name email jurisdiction department')
      .populate('jurisdiction.localAuthority', 'nameEn')
      .lean()
  ]);

  res.json({
    success: true,
    data: {
      summary: {
        totalComplaints,
        resolvedCount,
        pendingCount: Math.max(0, totalComplaints - resolvedCount),
        overdueCount,
        verificationPendingCount: verificationQueue.length,
        openEscalationsCount: escalations.length
      },
      verificationQueue,
      escalations,
      departmentPerf,
      officerPerf,
      officers
    }
  });
});

export const getSuperAdminDashboard = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    totalComplaints,
    realComplaints,
    demoComplaints,
    resolvedComplaints,
    unverifiedMappingsCount,
    activeRulesCount,
    pendingRulesCount,
    importLogs,
    byState,
    byDepartment
  ] = await Promise.all([
    User.countDocuments(),
    Complaint.countDocuments(),
    Complaint.countDocuments({ isDemoData: false }),
    Complaint.countDocuments({ isDemoData: true }),
    Complaint.countDocuments({ status: 'Resolved' }),
    Complaint.countDocuments({
      $or: [{ 'routing.localAuthority': null }, { 'routing.needsAdminVerification': true }]
    }),
    DepartmentRoutingRule.countDocuments({ isActive: true, verificationStatus: 'APPROVED' }),
    DepartmentRoutingRule.countDocuments({ verificationStatus: 'PENDING' }),
    DataImportLog.find().populate('uploadedBy', 'name').sort({ createdAt: -1 }).limit(15).lean(),
    Complaint.aggregate([
      {
        $group: {
          _id: '$location.state',
          total: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } }
        }
      },
      { $lookup: { from: 'states', localField: '_id', foreignField: '_id', as: 'state' } },
      { $unwind: { path: '$state', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          nameEn: { $ifNull: ['$state.nameEn', 'Unknown'] },
          total: 1,
          resolved: 1
        }
      }
    ]),
    Complaint.aggregate([
      {
        $group: {
          _id: '$routing.department',
          total: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } }
        }
      },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } },
      { $unwind: { path: '$dept', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          nameEn: { $ifNull: ['$dept.nameEn', 'Unrouted / Verification'] },
          total: 1,
          resolved: 1
        }
      }
    ])
  ]);

  res.json({
    success: true,
    data: {
      summary: {
        totalUsers,
        totalComplaints,
        realComplaints,
        demoComplaints,
        resolvedComplaints,
        unverifiedMappingsCount,
        activeRulesCount,
        pendingRulesCount
      },
      byState,
      byDepartment,
      importLogs
    }
  });
});
