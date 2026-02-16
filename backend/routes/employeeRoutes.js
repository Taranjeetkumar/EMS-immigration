import express from 'express';
import {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  addDocument,
  deleteDocument
} from '../controllers/employeeController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getEmployees)
  .post(protect, authorize('admin', 'hr'), createEmployee);

router.route('/:id')
  .get(protect, getEmployee)
  .put(protect, authorize('admin', 'hr'), updateEmployee)
  .delete(protect, authorize('admin'), deleteEmployee);

router.route('/:id/documents')
  .post(protect, authorize('admin', 'hr'), addDocument);

router.route('/:id/documents/:docId')
  .delete(protect, authorize('admin', 'hr'), deleteDocument);

export default router;
