const express = require('express');
const router = express.Router();
const { 
  createMaintenanceRequest,
  getOwnerMaintenanceRequests,
  getTenantMaintenanceRequests,
  getMaintenanceById,
  updateMaintenanceRequest
} = require('../controllers/maintenanceController');
const { protect, isOwner, isTenant } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, isTenant, createMaintenanceRequest);

router.get('/owner', protect, isOwner, getOwnerMaintenanceRequests);
router.get('/tenant', protect, isTenant, getTenantMaintenanceRequests);

router.route('/:id')
  .get(protect, getMaintenanceById)
  .put(protect, isOwner, updateMaintenanceRequest);

module.exports = router;