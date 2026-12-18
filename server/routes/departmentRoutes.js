import { Router } from 'express';
import {
  createLocalAuthority,
  listDepartments,
  updateLocalAuthority
} from '../controllers/departmentController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', listDepartments);
router.post('/authorities', authenticate, authorizeRoles('LOCAL_ADMIN', 'SUPER_ADMIN'), createLocalAuthority);
router.patch('/authorities/:id', authenticate, authorizeRoles('LOCAL_ADMIN', 'SUPER_ADMIN'), updateLocalAuthority);

export default router;
