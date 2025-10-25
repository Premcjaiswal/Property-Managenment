const mongoose = require('mongoose');

const PropertySchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, required: true }
  },
  photos: [String],
  rent: {
    type: Number,
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  unit: {
    type: String,
    enum: ['sqft', 'sqm'],
    default: 'sqft'
  },
  type: {
    type: String,
    enum: ['apartment', 'house', 'condo', 'commercial', 'land'],
    required: true
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'maintenance'],
    default: 'available'
  },
  description: {
    type: String
  },
  amenities: [String],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Property', PropertySchema);