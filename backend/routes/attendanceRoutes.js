import express from 'express';
import {
  getAttendanceRecords,
  getTodayAttendance,
  markAttendance,
  updateAttendance,
  deleteAttendance,
  getAttendanceSummary
} from '../controllers/attendanceController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getAttendanceRecords)
  .post(protect, authorize('admin', 'hr'), markAttendance);

router.get('/today', protect, getTodayAttendance);

router.get('/summary/:employeeId', protect, getAttendanceSummary);

router.route('/:id')
  .put(protect, authorize('admin', 'hr'), updateAttendance)
  .delete(protect, authorize('admin'), deleteAttendance);

export default router;
