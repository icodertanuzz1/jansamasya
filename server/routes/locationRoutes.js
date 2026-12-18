import { Router } from 'express';
import {
  executeLgdImport,
  listBlocks,
  listDistricts,
  listGramPanchayats,
  listImportLogs,
  listStates,
  listSubDistricts,
  listUrbanLocalBodies,
  listVillages,
  listWards,
  previewLgdImport,
  verifyLocation
} from '../controllers/locationController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { datasetUpload } from '../middleware/upload.js';

const router = Router();

router.get('/states', listStates);
router.get('/districts', listDistricts);
router.get('/urban-local-bodies', listUrbanLocalBodies);
router.get('/wards', listWards);
router.get('/subdistricts', listSubDistricts);
router.get('/blocks', listBlocks);
router.get('/gram-panchayats', listGramPanchayats);
router.get('/villages', listVillages);
router.get('/verify', verifyLocation);

// Super Admin LGD Dataset Import Engine
router.post(
  '/import/preview',
  authenticate,
  authorizeRoles('SUPER_ADMIN'),
  datasetUpload.single('dataset'),
  previewLgdImport
);
router.post(
  '/import/commit',
  authenticate,
  authorizeRoles('SUPER_ADMIN'),
  datasetUpload.single('dataset'),
  executeLgdImport
);
router.get('/import/logs', authenticate, authorizeRoles('SUPER_ADMIN'), listImportLogs);

export default router;
