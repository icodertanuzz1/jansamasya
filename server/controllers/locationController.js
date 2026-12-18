import State from '../models/State.js';
import District from '../models/District.js';
import SubDistrict from '../models/SubDistrict.js';
import Block from '../models/Block.js';
import GramPanchayat from '../models/GramPanchayat.js';
import Village from '../models/Village.js';
import UrbanLocalBody from '../models/UrbanLocalBody.js';
import Ward from '../models/Ward.js';
import DataImportLog from '../models/DataImportLog.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { commitLgdImport, evaluateLgdImport, parseDatasetBuffer } from '../services/lgdImportService.js';
import { recordAuditLog } from '../utils/audit.js';

function buildSearchFilter(q, extra = {}) {
  const filter = { isActive: true, ...extra };
  if (q && String(q).trim()) {
    const regex = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ nameEn: regex }, { nameHi: regex }, { lgdCode: regex }];
  }
  return filter;
}

export const listStates = asyncHandler(async (req, res) => {
  const states = await State.find(buildSearchFilter(req.query.q)).sort({ nameEn: 1 }).lean();
  res.json({ success: true, data: states });
});

export const listDistricts = asyncHandler(async (req, res) => {
  const { stateId, q } = req.query;
  const extra = {};
  if (stateId) extra.state = stateId;
  const districts = await District.find(buildSearchFilter(q, extra)).sort({ nameEn: 1 }).lean();
  res.json({ success: true, data: districts });
});

export const listUrbanLocalBodies = asyncHandler(async (req, res) => {
  const { districtId, q } = req.query;
  if (!districtId) throw new AppError('districtId query parameter is required', 400);
  const ulbs = await UrbanLocalBody.find(buildSearchFilter(q, { district: districtId }))
    .sort({ nameEn: 1 })
    .lean();
  res.json({ success: true, data: ulbs });
});

export const listWards = asyncHandler(async (req, res) => {
  const { ulbId, q } = req.query;
  if (!ulbId) throw new AppError('ulbId query parameter is required', 400);
  const wards = await Ward.find(buildSearchFilter(q, { urbanLocalBody: ulbId }))
    .sort({ wardNumber: 1, nameEn: 1 })
    .lean();
  res.json({ success: true, data: wards });
});

export const listSubDistricts = asyncHandler(async (req, res) => {
  const { districtId, q } = req.query;
  if (!districtId) throw new AppError('districtId query parameter is required', 400);
  const items = await SubDistrict.find(buildSearchFilter(q, { district: districtId }))
    .sort({ nameEn: 1 })
    .lean();
  res.json({ success: true, data: items });
});

export const listBlocks = asyncHandler(async (req, res) => {
  const { districtId, subDistrictId, q } = req.query;
  if (!districtId) throw new AppError('districtId query parameter is required', 400);
  const extra = { district: districtId };
  if (subDistrictId) extra.subDistricts = subDistrictId;
  const blocks = await Block.find(buildSearchFilter(q, extra)).sort({ nameEn: 1 }).lean();
  res.json({ success: true, data: blocks });
});

export const listGramPanchayats = asyncHandler(async (req, res) => {
  const { districtId, blockId, q } = req.query;
  const extra = {};
  if (districtId) extra.district = districtId;
  if (blockId) extra.block = blockId;
  if (!districtId && !blockId) {
    throw new AppError('districtId or blockId query parameter is required', 400);
  }
  const gps = await GramPanchayat.find(buildSearchFilter(q, extra)).sort({ nameEn: 1 }).lean();
  res.json({ success: true, data: gps });
});

export const listVillages = asyncHandler(async (req, res) => {
  const { districtId, blockId, gramPanchayatId, subDistrictId, q } = req.query;
  const extra = {};
  if (districtId) extra.district = districtId;
  if (blockId) extra.block = blockId;
  if (gramPanchayatId) extra.gramPanchayat = gramPanchayatId;
  if (subDistrictId) extra.subDistrict = subDistrictId;
  if (!districtId && !blockId && !gramPanchayatId) {
    throw new AppError('districtId, blockId, or gramPanchayatId query parameter is required', 400);
  }
  const villages = await Village.find(buildSearchFilter(q, extra)).sort({ nameEn: 1 }).lean();
  res.json({ success: true, data: villages });
});

export const verifyLocation = asyncHandler(async (req, res) => {
  const { pinCode, districtId, stateId } = req.query;
  const matches = { pinCodeValid: false, villages: [], wards: [], district: null };

  if (pinCode) {
    matches.pinCodeValid = /^[1-9][0-9]{5}$/.test(String(pinCode).trim());
    if (matches.pinCodeValid) {
      matches.villages = await Village.find({ pinCode: String(pinCode).trim() })
        .select('nameEn nameHi lgdCode gramPanchayat block district')
        .limit(10)
        .lean();
      matches.wards = await Ward.find({ pinCode: String(pinCode).trim() })
        .select('wardNumber nameEn nameHi urbanLocalBody district')
        .limit(10)
        .lean();
    }
  }

  if (districtId) {
    matches.district = await District.findById(districtId).populate('state', 'nameEn nameHi lgdCode').lean();
  } else if (stateId) {
    matches.state = await State.findById(stateId).lean();
  }

  res.json({ success: true, data: matches });
});

export const previewLgdImport = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Dataset file (CSV, XLSX, or JSON) is required', 400);
  const { entityType, datasetVersion } = req.body;
  if (!entityType) throw new AppError('entityType is required', 400);

  const { format, rows } = await parseDatasetBuffer(req.file.buffer, req.file.originalname);
  const preview = await evaluateLgdImport({ entityType, rows, datasetVersion });

  await DataImportLog.create({
    uploadedBy: req.user._id,
    entityType,
    fileName: req.file.originalname,
    fileFormat: format,
    datasetVersion: datasetVersion || `preview-${new Date().toISOString().slice(0, 10)}`,
    status: 'PREVIEWED',
    totalRows: preview.totalRows,
    insertedCount: preview.wouldInsert,
    updatedCount: preview.wouldUpdate,
    failedCount: preview.failedCount,
    failedRowsSample: preview.failedRows.slice(0, 25)
  });

  res.json({
    success: true,
    data: {
      entityType,
      fileName: req.file.originalname,
      fileFormat: format,
      totalRows: preview.totalRows,
      validCount: preview.validCount,
      wouldInsert: preview.wouldInsert,
      wouldUpdate: preview.wouldUpdate,
      failedCount: preview.failedCount,
      failedRows: preview.failedRows.slice(0, 50),
      sampleValid: preview.sampleValid
    }
  });
});

export const executeLgdImport = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Dataset file (CSV, XLSX, or JSON) is required', 400);
  const { entityType, datasetVersion, sourceAttribution } = req.body;
  if (!entityType) throw new AppError('entityType is required', 400);

  const { format, rows } = await parseDatasetBuffer(req.file.buffer, req.file.originalname);
  const result = await commitLgdImport({
    entityType,
    rows,
    fileName: req.file.originalname,
    fileFormat: format,
    datasetVersion,
    sourceAttribution,
    uploadedBy: req.user._id
  });

  await recordAuditLog({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'LGD_DATASET_IMPORTED',
    resourceType: 'DataImportLog',
    resourceId: result.log._id,
    metadata: {
      entityType,
      datasetVersion: result.log.datasetVersion,
      inserted: result.summary.insertedCount,
      updated: result.summary.updatedCount,
      failed: result.summary.failedCount
    },
    ipAddress: req.ip
  });

  res.status(201).json({
    success: true,
    data: result
  });
});

export const listImportLogs = asyncHandler(async (_req, res) => {
  const logs = await DataImportLog.find()
    .populate('uploadedBy', 'name email')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.json({ success: true, data: logs });
});
