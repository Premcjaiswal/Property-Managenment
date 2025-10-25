const express = require('express');
const router = express.Router();
const { 
  createProperty,
  getOwnerProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
  getAvailableProperties
} = require('../controllers/propertyController');
const { protect, isOwner } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, isOwner, createProperty)
  .get(protect, isOwner, getOwnerProperties);

router.get('/available', protect, getAvailableProperties);

router.route('/:id')
  .get(protect, getPropertyById)
  .put(protect, isOwner, updateProperty)
  .delete(protect, isOwner, deleteProperty);

module.exports = router;