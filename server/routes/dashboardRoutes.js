import { Router } from 'express';
import {
  getCitizenDashboard,
  getLocalAdminDashboard,
  getOfficerDashboard,
  getPublicDashboard,
  getSuperAdminDashboard
} from '../controllers/dashboardController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/public', getPublicDashboard);
router.get('/citizen', authenticate, getCitizenDashboard);
router.get('/officer', authenticate, authorizeRoles('DEPARTMENT_OFFICER', 'LOCAL_ADMIN', 'SUPER_ADMIN'), getOfficerDashboard);
router.get('/local-admin', authenticate, authorizeRoles('LOCAL_ADMIN', 'SUPER_ADMIN'), getLocalAdminDashboard);
router.get('/super-admin', authenticate, authorizeRoles('SUPER_ADMIN'), getSuperAdminDashboard);

export default router;
