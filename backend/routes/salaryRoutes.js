import express from 'express';
import {
  getSalaryRecords,
  getSalaryRecord,
  createSalaryRecord,
  updateSalaryRecord,
  deleteSalaryRecord,
  processSalaryPayment,
  generateMonthlySalaries
} from '../controllers/salaryController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, authorize('admin', 'hr', 'accountant'), getSalaryRecords)
  .post(protect, authorize('admin', 'hr', 'accountant'), createSalaryRecord);

router.post('/generate', protect, authorize('admin', 'hr', 'accountant'), generateMonthlySalaries);

router.route('/:id')
  .get(protect, getSalaryRecord)
  .put(protect, authorize('admin', 'hr', 'accountant'), updateSalaryRecord)
  .delete(protect, authorize('admin'), deleteSalaryRecord);

router.put('/:id/pay', protect, authorize('admin', 'accountant'), processSalaryPayment);

export default router;
