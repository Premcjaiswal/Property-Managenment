const mongoose = require('mongoose');

const TenantSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  property: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true
  },
  moveInDate: {
    type: Date,
    required: true
  },
  moveOutDate: {
    type: Date
  },
  leaseAgreement: {
    type: String // URL to stored document
  },
  depositAmount: {
    type: Number,
    required: true
  },
  numberOfOccupants: {
    type: Number,
    required: true,
    default: 1
  },
  paymentHistory: [
    {
      amount: Number,
      date: Date,
      status: {
        type: String,
        enum: ['paid', 'unpaid', 'late'],
        default: 'unpaid'
      },
      paymentMethod: String,
      proofOfPayment: String // URL to payment receipt/screenshot
    }
  ],
  active: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Tenant', TenantSchema);