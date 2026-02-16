import express from 'express';
import {
  getTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getFinancialSummary,
  getMonthlyRevenue
} from '../controllers/transactionController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, authorize('admin', 'accountant', 'manager'), getTransactions)
  .post(protect, authorize('admin', 'accountant'), createTransaction);

router.get('/summary', protect, authorize('admin', 'accountant', 'manager'), getFinancialSummary);
router.get('/monthly', protect, authorize('admin', 'accountant', 'manager'), getMonthlyRevenue);

router.route('/:id')
  .get(protect, authorize('admin', 'accountant', 'manager'), getTransaction)
  .put(protect, authorize('admin', 'accountant'), updateTransaction)
  .delete(protect, authorize('admin'), deleteTransaction);

export default router;
