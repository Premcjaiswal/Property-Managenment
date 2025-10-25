const express = require('express');
const router = express.Router();
const { 
  generateRentInvoice,
  bulkGenerateInvoices,
  getOwnerRentInvoices,
  getTenantRentInvoices,
  updateRentInvoice
} = require('../controllers/rentController');
const { protect, isOwner, isTenant } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, isOwner, generateRentInvoice);

router.post('/bulk-generate', protect, isOwner, bulkGenerateInvoices);

router.get('/owner', protect, isOwner, getOwnerRentInvoices);
router.get('/tenant', protect, isTenant, getTenantRentInvoices);

router.route('/:id')
  .put(protect, updateRentInvoice);

module.exports = router;