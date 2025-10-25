const express = require('express');
const router = express.Router();
const { 
  inviteTenantByEmail,
  createTenant,
  getOwnerTenants,
  getTenantById,
  updateTenant,
  recordMoveOut,
  getMyRental
} = require('../controllers/tenantController');
const { protect, isOwner, isTenant } = require('../middleware/authMiddleware');

router.post('/invite', protect, isOwner, inviteTenantByEmail);

router.route('/')
  .post(protect, isOwner, createTenant)
  .get(protect, isOwner, getOwnerTenants);

router.get('/my-rental', protect, isTenant, getMyRental);

router.route('/:id')
  .get(protect, getTenantById)
  .put(protect, isOwner, updateTenant);

router.put('/:id/moveout', protect, isOwner, recordMoveOut);

module.exports = router;