const Tenant = require('../models/Tenant');
const Property = require('../models/Property');
const User = require('../models/User');

// @desc    Invite a tenant by email (returns registration link)
// @route   POST /api/tenants/invite
// @access  Private/Owner
const inviteTenantByEmail = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const clientBase = process.env.CLIENT_BASE_URL || 'http://localhost:3000';
    // Simple registration link with prefilled email and role tenant
    const inviteLink = `${clientBase}/register?role=tenant&email=${encodeURIComponent(email)}`;
    // In a real app, you would send this via email provider
    console.log('Invite link for tenant:', inviteLink);
    return res.json({ inviteLink });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new tenant record
// @route   POST /api/tenants
// @access  Private/Owner
const createTenant = async (req, res) => {
  try {
    const {
      userId,
      userEmail,
      email,
      propertyId,
      moveInDate,
      depositAmount,
      numberOfOccupants,
      leaseAgreement
    } = req.body;

    // Resolve userId from email if provided
    let resolvedUserId = userId;
    const candidateEmail = (userEmail || email || '').toString().trim().toLowerCase();
    if (!resolvedUserId && candidateEmail) {
      const user = await User.findOne({ email: candidateEmail });
      if (!user) {
        return res.status(404).json({ message: 'Tenant user not found' });
      }
      if (user.role !== 'tenant') {
        return res.status(400).json({ message: 'Provided email is not a tenant account' });
      }
      resolvedUserId = user._id;
    }

    if (!resolvedUserId) {
      return res.status(400).json({ message: 'Tenant identifier (userId or userEmail) is required' });
    }

    if (!propertyId) {
      return res.status(400).json({ message: 'propertyId is required' });
    }
    if (!moveInDate) {
      return res.status(400).json({ message: 'moveInDate is required' });
    }
    if (depositAmount === undefined || depositAmount === null) {
      return res.status(400).json({ message: 'depositAmount is required' });
    }

    // Check if property exists and belongs to owner
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }
    
    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to add tenant to this property' });
    }

    // Check if property is available
    if (property.status !== 'available') {
      return res.status(400).json({ message: 'Property is not available for rent' });
    }

    // Prevent duplicate active tenant for same property
    const existingActive = await Tenant.findOne({ property: propertyId, active: true });
    if (existingActive) {
      return res.status(400).json({ message: 'Property already has an active tenant' });
    }

    // Create tenant record
    const tenant = await Tenant.create({
      user: resolvedUserId,
      property: propertyId,
      moveInDate,
      depositAmount,
      numberOfOccupants,
      leaseAgreement
    });

    // Update property status to occupied
    property.status = 'occupied';
    await property.save();

    res.status(201).json(tenant);
  } catch (error) {
    // Normalize mongoose validation error
    if (error?.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all tenants for owner's properties
// @route   GET /api/tenants
// @access  Private/Owner
const getOwnerTenants = async (req, res) => {
  try {
    // Find all properties owned by this user
    const properties = await Property.find({ owner: req.user._id });
    const propertyIds = properties.map(property => property._id);

    // Find all tenants for these properties
    const tenants = await Tenant.find({ property: { $in: propertyIds } })
      .populate('user', 'name email phone idProof idProofNumber')
      .populate('property', 'address');

    res.json(tenants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get tenant details by ID
// @route   GET /api/tenants/:id
// @access  Private
const getTenantById = async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.params.id)
      .populate('user', 'name email phone idProof idProofNumber')
      .populate('property', 'address');

    if (!tenant) {
      return res.status(404).json({ message: 'Tenant record not found' });
    }

    // Check if user is owner of this property or the tenant
    const property = await Property.findById(tenant.property);
    if (
      property.owner.toString() !== req.user._id.toString() &&
      tenant.user.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to access this tenant record' });
    }

    res.json(tenant);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update tenant record
// @route   PUT /api/tenants/:id
// @access  Private/Owner
const updateTenant = async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.params.id);

    if (!tenant) {
      return res.status(404).json({ message: 'Tenant record not found' });
    }

    // Check if user is owner of this property
    const property = await Property.findById(tenant.property);
    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this tenant record' });
    }

    const {
      moveInDate,
      moveOutDate,
      depositAmount,
      numberOfOccupants,
      leaseAgreement,
      active
    } = req.body;

    tenant.moveInDate = moveInDate || tenant.moveInDate;
    tenant.moveOutDate = moveOutDate || tenant.moveOutDate;
    tenant.depositAmount = depositAmount || tenant.depositAmount;
    tenant.numberOfOccupants = numberOfOccupants || tenant.numberOfOccupants;
    tenant.leaseAgreement = leaseAgreement || tenant.leaseAgreement;
    
    if (active !== undefined) {
      tenant.active = active;
      // If tenant is no longer active, update property status
      if (!active) {
        const propertyToUpdate = await Property.findById(tenant.property);
        propertyToUpdate.status = 'available';
        await propertyToUpdate.save();
      }
    }

    const updatedTenant = await tenant.save();
    res.json(updatedTenant);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Record tenant move-out
// @route   PUT /api/tenants/:id/moveout
// @access  Private/Owner
const recordMoveOut = async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.params.id);

    if (!tenant) {
      return res.status(404).json({ message: 'Tenant record not found' });
    }

    // Check if user is owner of this property
    const property = await Property.findById(tenant.property);
    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this tenant record' });
    }

    const { moveOutDate } = req.body;

    tenant.moveOutDate = moveOutDate;
    tenant.active = false;

    // Update property status to available
    property.status = 'available';
    await property.save();

    const updatedTenant = await tenant.save();
    res.json(updatedTenant);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get tenant's current rental
// @route   GET /api/tenants/my-rental
// @access  Private/Tenant
const getMyRental = async (req, res) => {
  try {
    const tenant = await Tenant.findOne({ 
      user: req.user._id,
      active: true
    })
      .populate('property');

    if (!tenant) {
      return res.status(404).json({ message: 'No active rental found' });
    }

    res.json(tenant);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  inviteTenantByEmail,
  createTenant,
  getOwnerTenants,
  getTenantById,
  updateTenant,
  recordMoveOut,
  getMyRental
};