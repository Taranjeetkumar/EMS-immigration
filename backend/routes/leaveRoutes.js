import express from 'express';
import {
  getLeaveRequests,
  getLeaveRequest,
  createLeaveRequest,
  updateLeaveRequest,
  deleteLeaveRequest,
  approveLeaveRequest,
  rejectLeaveRequest
} from '../controllers/leaveController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getLeaveRequests)
  .post(protect, createLeaveRequest);

router.route('/:id')
  .get(protect, getLeaveRequest)
  .put(protect, updateLeaveRequest)
  .delete(protect, deleteLeaveRequest);

router.put('/:id/approve', protect, authorize('admin', 'hr', 'manager'), approveLeaveRequest);
router.put('/:id/reject', protect, authorize('admin', 'hr', 'manager'), rejectLeaveRequest);

export default router;
