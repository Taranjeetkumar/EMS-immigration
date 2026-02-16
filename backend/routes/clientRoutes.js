import express from 'express';
import {
  getClients,
  getClient,
  createClient,
  updateClient,
  deleteClient,
  addPayment,
  addDocument,
  deleteDocument,
  updateCaseStatus
} from '../controllers/clientController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getClients)
  .post(protect, createClient);

router.route('/:id')
  .get(protect, getClient)
  .put(protect, updateClient)
  .delete(protect, authorize('admin'), deleteClient);

router.route('/:id/payments')
  .post(protect, authorize('admin', 'accountant'), addPayment);

router.route('/:id/documents')
  .post(protect, addDocument);

router.route('/:id/documents/:docId')
  .delete(protect, deleteDocument);

router.route('/:id/status')
  .put(protect, updateCaseStatus);

export default router;
