import path from 'path';
import { parse } from 'csv-parse/sync';
import ExcelJS from 'exceljs';
import State from '../models/State.js';
import District from '../models/District.js';
import SubDistrict from '../models/SubDistrict.js';
import Block from '../models/Block.js';
import GramPanchayat from '../models/GramPanchayat.js';
import Village from '../models/Village.js';
import UrbanLocalBody from '../models/UrbanLocalBody.js';
import Ward from '../models/Ward.js';
import DataImportLog from '../models/DataImportLog.js';
import { AppError } from '../utils/errors.js';

const ENTITY_CONFIG = {
  STATE: {
    model: State,
    requiredFields: ['lgdCode', 'nameEn'],
    parentChecks: []
  },
  DISTRICT: {
    model: District,
    requiredFields: ['lgdCode', 'nameEn', 'stateLgdCode'],
    parentChecks: [{ field: 'stateLgdCode', model: State, targetField: 'state' }]
  },
  SUB_DISTRICT: {
    model: SubDistrict,
    requiredFields: ['lgdCode', 'nameEn', 'districtLgdCode'],
    parentChecks: [{ field: 'districtLgdCode', model: District, targetField: 'district', copyState: true }]
  },
  BLOCK: {
    model: Block,
    requiredFields: ['lgdCode', 'nameEn', 'districtLgdCode'],
    parentChecks: [{ field: 'districtLgdCode', model: District, targetField: 'district', copyState: true }]
  },
  GRAM_PANCHAYAT: {
    model: GramPanchayat,
    requiredFields: ['lgdCode', 'nameEn', 'blockLgdCode'],
    parentChecks: [
      { field: 'blockLgdCode', model: Block, targetField: 'block', copyDistrictAndState: true }
    ]
  },
  VILLAGE: {
    model: Village,
    requiredFields: ['lgdCode', 'nameEn', 'districtLgdCode'],
    parentChecks: [
      { field: 'districtLgdCode', model: District, targetField: 'district', copyState: true },
      { field: 'blockLgdCode', model: Block, targetField: 'block', optional: true },
      { field: 'subDistrictLgdCode', model: SubDistrict, targetField: 'subDistrict', optional: true },
      { field: 'gramPanchayatLgdCode', model: GramPanchayat, targetField: 'gramPanchayat', optional: true }
    ]
  },
  URBAN_LOCAL_BODY: {
    model: UrbanLocalBody,
    requiredFields: ['lgdCode', 'nameEn', 'districtLgdCode'],
    parentChecks: [{ field: 'districtLgdCode', model: District, targetField: 'district', copyState: true }]
  },
  WARD: {
    model: Ward,
    requiredFields: ['wardNumber', 'nameEn', 'ulbLgdCode'],
    parentChecks: [
      { field: 'ulbLgdCode', model: UrbanLocalBody, targetField: 'urbanLocalBody', copyDistrictAndState: true }
    ]
  }
};

function normalizeRowKeys(row) {
  const map = {};
  for (const [rawKey, rawVal] of Object.entries(row)) {
    const key = String(rawKey || '').trim();
    const val = rawVal === null || rawVal === undefined ? '' : String(rawVal).trim();
    const lower = key.toLowerCase().replace(/[\s_-]+/g, '');
    if (['lgdcode', 'code', 'statecode', 'districtcode', 'villagecode', 'gpcode', 'ulbcode', 'blockcode', 'subdistrictcode'].includes(lower)) {
      if (!map.lgdCode) map.lgdCode = val;
    }
    if (['nameen', 'name', 'englishname', 'statename', 'districtname', 'villagename', 'gpname', 'ulbname', 'blockname', 'wardname'].includes(lower)) {
      if (!map.nameEn) map.nameEn = val;
    }
    if (['namehi', 'hindiname', 'localname'].includes(lower)) {
      map.nameHi = val;
    }
    if (['statelgdcode', 'statecode', 'parentstatecode'].includes(lower)) map.stateLgdCode = val;
    if (['districtlgdcode', 'districtcode', 'parentdistrictcode'].includes(lower)) map.districtLgdCode = val;
    if (['subdistrictlgdcode', 'tehsillgdcode', 'subdistrictcode'].includes(lower)) map.subDistrictLgdCode = val;
    if (['blocklgdcode', 'blockcode'].includes(lower)) map.blockLgdCode = val;
    if (['grampanchayatlgdcode', 'gplgdcode', 'gpcode'].includes(lower)) map.gramPanchayatLgdCode = val;
    if (['ulblgdcode', 'urbanlocalbodylgdcode', 'ulbcode'].includes(lower)) map.ulbLgdCode = val;
    if (['type', 'statetype'].includes(lower)) map.type = val.toUpperCase();
    if (['ulbtype', 'localbodytype'].includes(lower)) map.ulbType = val.toUpperCase();
    if (['localterm'].includes(lower)) map.localTerm = val;
    if (['wardnumber', 'wardno'].includes(lower)) map.wardNumber = val;
    if (['pincode', 'pin'].includes(lower)) map.pinCode = val;
    if (['censuscode'].includes(lower)) map.censusCode = val;
    if (['portalurl'].includes(lower)) map.portalUrl = val;
    if (['sourceurl'].includes(lower)) map.sourceUrl = val;

    // Preserve exact camelCase keys too if provided in JSON
    if (key in row && !(key in map)) {
      map[key] = val;
    }
  }
  return map;
}

export async function parseDatasetBuffer(buffer, originalName) {
  const ext = path.extname(originalName).toLowerCase().replace('.', '');
  if (ext === 'csv') {
    const records = parse(buffer.toString('utf8'), {
      columns: true,
      skip_empty_lines: true,
      trim: true
    });
    return { format: 'csv', rows: records.map(normalizeRowKeys) };
  }

  if (ext === 'json') {
    const parsed = JSON.parse(buffer.toString('utf8'));
    const arr = Array.isArray(parsed) ? parsed : parsed.records || parsed.data || [];
    if (!Array.isArray(arr)) {
      throw new AppError('JSON dataset must be an array or contain a records/data array', 400);
    }
    return { format: 'json', rows: arr.map(normalizeRowKeys) };
  }

  if (ext === 'xlsx') {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);
    const worksheet = workbook.worksheets[0];
    if (!worksheet) {
      throw new AppError('XLSX workbook has no sheets', 400);
    }
    const headers = [];
    const rows = [];
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) {
        row.eachCell((cell, colNumber) => {
          headers[colNumber] = String(cell.value || '').trim();
        });
      } else {
        const obj = {};
        headers.forEach((h, colIdx) => {
          if (h) obj[h] = row.getCell(colIdx).value ?? '';
        });
        if (Object.values(obj).some((v) => String(v).trim() !== '')) {
          rows.push(normalizeRowKeys(obj));
        }
      }
    });
    return { format: 'xlsx', rows };
  }

  throw new AppError('Unsupported dataset format. Use CSV, XLSX, or JSON.', 400);
}

function isValidLgdCode(code) {
  return /^[A-Za-z0-9_-]{1,24}$/.test(String(code || '').trim());
}

export async function evaluateLgdImport({ entityType, rows, datasetVersion }) {
  const cfg = ENTITY_CONFIG[entityType];
  if (!cfg) {
    throw new AppError(`Unsupported LGD entityType: ${entityType}`, 400);
  }
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new AppError('Uploaded dataset contains zero data rows', 400);
  }

  const seenCodesInFile = new Set();
  const validPayloads = [];
  const failedRows = [];
  const parentCaches = new Map();

  async function findParent(model, lgdCode) {
    const cacheKey = `${model.modelName}:${lgdCode}`;
    if (parentCaches.has(cacheKey)) return parentCaches.get(cacheKey);
    const doc = await model.findOne({ lgdCode: String(lgdCode).trim() }).lean();
    parentCaches.set(cacheKey, doc || null);
    return doc || null;
  }

  for (let idx = 0; idx < rows.length; idx += 1) {
    const rowNum = idx + 1;
    const row = rows[idx];
    const reasons = [];

    for (const reqField of cfg.requiredFields) {
      if (!row[reqField] || String(row[reqField]).trim() === '') {
        reasons.push(`Missing required field '${reqField}'`);
      }
    }

    if (row.lgdCode && !isValidLgdCode(row.lgdCode)) {
      reasons.push(`Invalid LGD code '${row.lgdCode}'`);
    }

    const dedupKey = entityType === 'WARD'
      ? `${row.ulbLgdCode || ''}#${row.wardNumber || ''}`
      : String(row.lgdCode || '').trim();

    if (dedupKey) {
      if (seenCodesInFile.has(dedupKey)) {
        reasons.push(`Duplicate identifier '${dedupKey}' within file`);
      } else {
        seenCodesInFile.add(dedupKey);
      }
    }

    const resolvedRefs = {};
    for (const pCheck of cfg.parentChecks) {
      const parentCode = row[pCheck.field];
      if (!parentCode) {
        if (!pCheck.optional) reasons.push(`Missing parent reference '${pCheck.field}'`);
        continue;
      }
      const parentDoc = await findParent(pCheck.model, parentCode);
      if (!parentDoc) {
        reasons.push(`Parent ${pCheck.model.modelName} with LGD code '${parentCode}' not found`);
      } else {
        resolvedRefs[pCheck.targetField] = parentDoc._id;
        if (pCheck.copyState) resolvedRefs.state = parentDoc.state;
        if (pCheck.copyDistrictAndState) {
          resolvedRefs.district = parentDoc.district;
          resolvedRefs.state = parentDoc.state;
        }
      }
    }

    if (entityType === 'WARD' && row.wardNumber && Number.isNaN(Number(row.wardNumber))) {
      reasons.push(`wardNumber '${row.wardNumber}' must be numeric`);
    }

    if (reasons.length > 0) {
      failedRows.push({
        rowNumber: rowNum,
        lgdCode: row.lgdCode || dedupKey || 'N/A',
        reason: reasons.join('; ')
      });
      continue;
    }

    const payload = {
      nameEn: row.nameEn,
      nameHi: row.nameHi || undefined,
      lgdCode: row.lgdCode || undefined,
      verificationStatus: 'verified',
      datasetVersion: datasetVersion || `lgd-import-${new Date().toISOString().slice(0, 10)}`,
      sourceUrl: row.sourceUrl || 'https://lgdirectory.gov.in/',
      isActive: true,
      ...resolvedRefs
    };

    if (entityType === 'STATE') {
      payload.type = row.type === 'UNION_TERRITORY' ? 'UNION_TERRITORY' : 'STATE';
    }
    if (entityType === 'DISTRICT') {
      payload.stateLgdCode = row.stateLgdCode;
      if (row.censusCode) payload.censusCode = row.censusCode;
    }
    if (entityType === 'SUB_DISTRICT' && row.localTerm) {
      payload.localTerm = row.localTerm;
    }
    if (entityType === 'URBAN_LOCAL_BODY') {
      const allowedUlbTypes = ['MUNICIPAL_CORPORATION', 'MUNICIPAL_COUNCIL', 'NAGAR_PANCHAYAT', 'CANTONMENT_BOARD', 'OTHER'];
      payload.ulbType = allowedUlbTypes.includes(row.ulbType) ? row.ulbType : 'MUNICIPAL_COUNCIL';
      if (row.portalUrl) payload.portalUrl = row.portalUrl;
    }
    if (entityType === 'WARD') {
      payload.wardNumber = Number(row.wardNumber);
      if (row.pinCode) payload.pinCode = row.pinCode;
    }
    if (entityType === 'VILLAGE' && row.pinCode) {
      payload.pinCode = row.pinCode;
    }

    validPayloads.push(payload);
  }

  // Determine how many are inserts vs updates without mutating database
  let wouldInsert = 0;
  let wouldUpdate = 0;

  for (const item of validPayloads) {
    const query = entityType === 'WARD'
      ? { urbanLocalBody: item.urbanLocalBody, wardNumber: item.wardNumber }
      : { lgdCode: item.lgdCode };
    const exists = await cfg.model.exists(query);
    if (exists) wouldUpdate += 1;
    else wouldInsert += 1;
  }

  return {
    totalRows: rows.length,
    validCount: validPayloads.length,
    wouldInsert,
    wouldUpdate,
    failedCount: failedRows.length,
    failedRows,
    validPayloads,
    sampleValid: validPayloads.slice(0, 10)
  };
}

export async function commitLgdImport({
  entityType,
  rows,
  fileName,
  fileFormat,
  datasetVersion,
  sourceAttribution,
  uploadedBy
}) {
  const evaluation = await evaluateLgdImport({ entityType, rows, datasetVersion });
  const cfg = ENTITY_CONFIG[entityType];

  // Guardrail: never replace valid location records if zero valid rows exist
  if (evaluation.validPayloads.length === 0) {
    const log = await DataImportLog.create({
      uploadedBy,
      entityType,
      fileName,
      fileFormat,
      datasetVersion: datasetVersion || 'invalid',
      sourceAttribution: sourceAttribution || 'https://lgdirectory.gov.in/',
      status: 'REJECTED',
      totalRows: evaluation.totalRows,
      insertedCount: 0,
      updatedCount: 0,
      skippedCount: 0,
      failedCount: evaluation.failedCount,
      failedRowsSample: evaluation.failedRows.slice(0, 50)
    });
    throw new AppError('Import rejected: no valid records passed validation. Existing location data untouched.', 400, {
      importLogId: log._id,
      failedRows: evaluation.failedRows.slice(0, 25)
    });
  }

  let insertedCount = 0;
  let updatedCount = 0;
  let failedCount = evaluation.failedCount;
  const failedRows = [...evaluation.failedRows];

  for (const item of evaluation.validPayloads) {
    try {
      const filter = entityType === 'WARD'
        ? { urbanLocalBody: item.urbanLocalBody, wardNumber: item.wardNumber }
        : { lgdCode: item.lgdCode };

      const existing = await cfg.model.findOne(filter);
      if (existing) {
        await cfg.model.updateOne({ _id: existing._id }, { $set: item });
        updatedCount += 1;
      } else {
        await cfg.model.create(item);
        insertedCount += 1;
      }
    } catch (err) {
      failedCount += 1;
      failedRows.push({
        rowNumber: 0,
        lgdCode: item.lgdCode || String(item.wardNumber || ''),
        reason: err.message
      });
    }
  }

  const log = await DataImportLog.create({
    uploadedBy,
    entityType,
    fileName,
    fileFormat,
    datasetVersion: datasetVersion || `lgd-import-${new Date().toISOString().slice(0, 10)}`,
    sourceAttribution: sourceAttribution || 'https://lgdirectory.gov.in/',
    status: failedCount > 0 ? 'COMPLETED_WITH_ERRORS' : 'COMPLETED',
    totalRows: evaluation.totalRows,
    insertedCount,
    updatedCount,
    skippedCount: 0,
    failedCount,
    failedRowsSample: failedRows.slice(0, 50)
  });

  return {
    log,
    summary: {
      totalRows: evaluation.totalRows,
      insertedCount,
      updatedCount,
      failedCount,
      failedRows: failedRows.slice(0, 50)
    }
  };
}
