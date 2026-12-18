import { Router } from 'express';
import {
  createCategory,
  createEscalationPolicy,
  createOfficialUser,
  listAuditLogs,
  listCategories,
  listEscalationPolicies,
  listUsers,
  updateCategory,
  updateEscalationPolicy,
  updateUserStatus
} from '../controllers/adminController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/categories', listCategories);

router.use(authenticate);
router.post('/categories', authorizeRoles('SUPER_ADMIN'), createCategory);
router.patch('/categories/:id', authorizeRoles('SUPER_ADMIN'), updateCategory);

router.get('/escalation-policies', authorizeRoles('LOCAL_ADMIN', 'SUPER_ADMIN'), listEscalationPolicies);
router.post('/escalation-policies', authorizeRoles('SUPER_ADMIN'), createEscalationPolicy);
router.patch('/escalation-policies/:id', authorizeRoles('SUPER_ADMIN'), updateEscalationPolicy);

router.get('/users', authorizeRoles('LOCAL_ADMIN', 'SUPER_ADMIN'), listUsers);
router.post('/users', authorizeRoles('LOCAL_ADMIN', 'SUPER_ADMIN'), createOfficialUser);
router.patch('/users/:id', authorizeRoles('SUPER_ADMIN'), updateUserStatus);

router.get('/audit-logs', authorizeRoles('SUPER_ADMIN'), listAuditLogs);

export default router;
