import { Router } from 'express';
import {
  acceptAssignment,
  createComplaint,
  getComplaintById,
  getMapComplaints,
  getMyComplaints,
  getOfficerAssignedComplaints,
  listComplaints,
  mergeDuplicateComplaint,
  removeUpvote,
  submitFeedback,
  updateComplaintStatus,
  upvoteComplaint,
  verifyAndAssignRouting
} from '../controllers/complaintController.js';
import { authenticate, authorizeRoles, optionalAuth } from '../middleware/auth.js';
import { mediaUpload } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import {
  feedbackSchema,
  statusUpdateSchema,
  verifyRoutingSchema
} from '../validators/complaintValidator.js';

const router = Router();

router.get('/', optionalAuth, listComplaints);
router.get('/map', getMapComplaints);
router.get('/my', authenticate, getMyComplaints);
router.get(
  '/officer/assigned',
  authenticate,
  authorizeRoles('DEPARTMENT_OFFICER', 'LOCAL_ADMIN', 'SUPER_ADMIN'),
  getOfficerAssignedComplaints
);

router.post(
  '/',
  authenticate,
  mediaUpload.fields([
    { name: 'photos', maxCount: 5 },
    { name: 'video', maxCount: 1 }
  ]),
  createComplaint
);

router.get('/:id', optionalAuth, getComplaintById);
router.post('/:id/vote', authenticate, upvoteComplaint);
router.delete('/:id/vote', authenticate, removeUpvote);
router.post('/:id/feedback', authenticate, validate(feedbackSchema), submitFeedback);

router.patch(
  '/:id/accept',
  authenticate,
  authorizeRoles('DEPARTMENT_OFFICER', 'LOCAL_ADMIN', 'SUPER_ADMIN'),
  acceptAssignment
);

router.patch(
  '/:id/status',
  authenticate,
  authorizeRoles('DEPARTMENT_OFFICER', 'LOCAL_ADMIN', 'SUPER_ADMIN'),
  mediaUpload.array('evidencePhotos', 4),
  validate(statusUpdateSchema),
  updateComplaintStatus
);

router.patch(
  '/:id/verify-routing',
  authenticate,
  authorizeRoles('LOCAL_ADMIN', 'SUPER_ADMIN'),
  validate(verifyRoutingSchema),
  verifyAndAssignRouting
);

router.post(
  '/:id/merge-duplicate',
  authenticate,
  authorizeRoles('LOCAL_ADMIN', 'SUPER_ADMIN'),
  mergeDuplicateComplaint
);

export default router;
