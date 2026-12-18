import { Router } from 'express';
import {
  createRoutingRule,
  evaluateRoutingPreview,
  listRoutingRules,
  updateRoutingRule
} from '../controllers/routingController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.post('/evaluate', evaluateRoutingPreview);
router.get('/rules', authenticate, authorizeRoles('LOCAL_ADMIN', 'SUPER_ADMIN'), listRoutingRules);
router.post('/rules', authenticate, authorizeRoles('LOCAL_ADMIN', 'SUPER_ADMIN'), createRoutingRule);
router.patch('/rules/:id', authenticate, authorizeRoles('LOCAL_ADMIN', 'SUPER_ADMIN'), updateRoutingRule);

export default router;
