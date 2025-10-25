const Property = require('../models/Property');

// @desc    Create a new property
// @route   POST /api/properties
// @access  Private/Owner
const createProperty = async (req, res) => {
  try {
    const {
      address,
      photos,
      rent,
      size,
      unit,
      type,
      description,
      amenities
    } = req.body;

    const property = await Property.create({
      owner: req.user._id,
      address,
      photos,
      rent,
      size,
      unit,
      type,
      description,
      amenities
    });

    res.status(201).json(property);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all properties by owner
// @route   GET /api/properties
// @access  Private/Owner
const getOwnerProperties = async (req, res) => {
  try {
    const properties = await Property.find({ owner: req.user._id });
    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get property by ID
// @route   GET /api/properties/:id
// @access  Private
const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Check if user is owner or tenant of this property
    if (
      property.owner.toString() !== req.user._id.toString() &&
      req.user.role !== 'tenant'
    ) {
      return res.status(403).json({ message: 'Not authorized to access this property' });
    }

    res.json(property);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update property
// @route   PUT /api/properties/:id
// @access  Private/Owner
const updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Check if user is owner of this property
    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this property' });
    }

    const {
      address,
      photos,
      rent,
      size,
      unit,
      type,
      status,
      description,
      amenities
    } = req.body;

    property.address = address || property.address;
    property.photos = photos || property.photos;
    property.rent = rent || property.rent;
    property.size = size || property.size;
    property.unit = unit || property.unit;
    property.type = type || property.type;
    property.status = status || property.status;
    property.description = description || property.description;
    property.amenities = amenities || property.amenities;

    const updatedProperty = await property.save();
    res.json(updatedProperty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete property
// @route   DELETE /api/properties/:id
// @access  Private/Owner
const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Check if user is owner of this property
    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this property' });
    }

    await Property.findByIdAndDelete(req.params.id);
    res.json({ message: 'Property removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get available properties
// @route   GET /api/properties/available
// @access  Private
const getAvailableProperties = async (req, res) => {
  try {
    const properties = await Property.find({ status: 'available' });
    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createProperty,
  getOwnerProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
  getAvailableProperties
};