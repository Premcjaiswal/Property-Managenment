const Maintenance = require('../models/Maintenance');
const Property = require('../models/Property');
const Tenant = require('../models/Tenant');

// @desc    Create a new maintenance request
// @route   POST /api/maintenance
// @access  Private/Tenant
const createMaintenanceRequest = async (req, res) => {
  try {
    const {
      propertyId,
      title,
      description,
      category,
      priority
    } = req.body;

    // Verify tenant is renting this property
    const tenant = await Tenant.findOne({
      user: req.user._id,
      property: propertyId,
      active: true
    });

    if (!tenant) {
      return res.status(403).json({ message: 'You are not authorized to create maintenance requests for this property' });
    }

    const maintenance = await Maintenance.create({
      property: propertyId,
      tenant: req.user._id,
      title,
      description,
      category,
      priority: priority || 'medium'
    });

    res.status(201).json(maintenance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all maintenance requests for a property owner
// @route   GET /api/maintenance/owner
// @access  Private/Owner
const getOwnerMaintenanceRequests = async (req, res) => {
  try {
    // Find all properties owned by this user
    const properties = await Property.find({ owner: req.user._id });
    const propertyIds = properties.map(property => property._id);

    // Find all maintenance requests for these properties
    const maintenanceRequests = await Maintenance.find({ property: { $in: propertyIds } })
      .populate('property', 'address')
      .populate('tenant', 'name email phone');

    res.json(maintenanceRequests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all maintenance requests for a tenant
// @route   GET /api/maintenance/tenant
// @access  Private/Tenant
const getTenantMaintenanceRequests = async (req, res) => {
  try {
    const maintenanceRequests = await Maintenance.find({ tenant: req.user._id })
      .populate('property', 'address');

    res.json(maintenanceRequests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get maintenance request by ID
// @route   GET /api/maintenance/:id
// @access  Private
const getMaintenanceById = async (req, res) => {
  try {
    const maintenance = await Maintenance.findById(req.params.id)
      .populate('property', 'address')
      .populate('tenant', 'name email phone');

    if (!maintenance) {
      return res.status(404).json({ message: 'Maintenance request not found' });
    }

    // Check if user is owner of this property or the tenant who created the request
    const property = await Property.findById(maintenance.property);
    if (
      property.owner.toString() !== req.user._id.toString() &&
      maintenance.tenant.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to access this maintenance request' });
    }

    res.json(maintenance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update maintenance request
// @route   PUT /api/maintenance/:id
// @access  Private/Owner
const updateMaintenanceRequest = async (req, res) => {
  try {
    const maintenance = await Maintenance.findById(req.params.id);

    if (!maintenance) {
      return res.status(404).json({ message: 'Maintenance request not found' });
    }

    // Check if user is owner of this property
    const property = await Property.findById(maintenance.property);
    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this maintenance request' });
    }

    const {
      status,
      assignedTo,
      cost
    } = req.body;

    maintenance.status = status || maintenance.status;
    maintenance.assignedTo = assignedTo || maintenance.assignedTo;
    maintenance.cost = cost || maintenance.cost;
    maintenance.updatedAt = Date.now();

    const updatedMaintenance = await maintenance.save();
    res.json(updatedMaintenance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createMaintenanceRequest,
  getOwnerMaintenanceRequests,
  getTenantMaintenanceRequests,
  getMaintenanceById,
  updateMaintenanceRequest
};