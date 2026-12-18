import { Router } from 'express';
import {
  listEscalations,
  reassignEscalatedComplaint,
  triggerEscalationCheck
} from '../controllers/escalationController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, authorizeRoles('LOCAL_ADMIN', 'SUPER_ADMIN'));

router.get('/', listEscalations);
router.post('/run', triggerEscalationCheck);
router.patch('/:id/reassign', reassignEscalatedComplaint);

export default router;
