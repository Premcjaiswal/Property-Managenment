const RentInvoice = require('../models/RentInvoice');
const Property = require('../models/Property');
const Tenant = require('../models/Tenant');

// @desc    Generate a new rent invoice
// @route   POST /api/rent
// @access  Private/Owner
const generateRentInvoice = async (req, res) => {
  try {
    const {
      tenantId,
      amount,
      dueDate,
      notes
    } = req.body;

    // Verify tenant exists
    const tenant = await Tenant.findById(tenantId);
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    // Verify property belongs to owner
    const property = await Property.findById(tenant.property);
    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to generate rent invoice for this property' });
    }

    // Compute default due date from tenant move-in day if not provided
    let computedDue = dueDate ? new Date(dueDate) : null;
    if (!computedDue) {
      const moveIn = new Date(tenant.moveInDate);
      const day = moveIn.getDate();
      const now = new Date();
      let year = now.getFullYear();
      let month = now.getMonth();
      if (now.getDate() >= day) {
        month += 1; // next month
        if (month > 11) { month = 0; year += 1; }
      }
      computedDue = new Date(year, month, day);
    }

    const rentInvoice = await RentInvoice.create({
      property: tenant.property,
      tenant: tenantId,
      amount: amount || property.rent,
      dueDate: computedDue,
      notes
    });

    res.status(201).json(rentInvoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bulk generate invoices for all occupied properties with active tenants
// @route   POST /api/rent/bulk-generate
// @access  Private/Owner
const bulkGenerateInvoices = async (req, res) => {
  try {
    const { dueDate, notes } = req.body;

    // Get owner's occupied properties
    const properties = await Property.find({ owner: req.user._id, status: 'occupied' });
    const propertyIds = properties.map(p => p._id);

    // Find active tenants on these properties
    const tenants = await Tenant.find({ property: { $in: propertyIds }, active: true });

    const created = [];
    for (const t of tenants) {
      const prop = properties.find(p => p._id.toString() === t.property.toString());

      // Compute default due date per tenant from their move-in day if not provided
      let computedDue = dueDate ? new Date(dueDate) : null;
      if (!computedDue) {
        const moveIn = new Date(t.moveInDate);
        const day = moveIn.getDate();
        const now = new Date();
        let year = now.getFullYear();
        let month = now.getMonth();
        if (now.getDate() >= day) {
          month += 1;
          if (month > 11) { month = 0; year += 1; }
        }
        computedDue = new Date(year, month, day);
      }

      const invoice = await RentInvoice.create({
        property: t.property,
        tenant: t._id,
        amount: prop?.rent || 0,
        dueDate: computedDue,
        notes
      });
      created.push(invoice);
    }

    res.status(201).json({ count: created.length, invoices: created });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all rent invoices for a property owner
// @route   GET /api/rent/owner
// @access  Private/Owner
const getOwnerRentInvoices = async (req, res) => {
  try {
    // Find all properties owned by this user
    const properties = await Property.find({ owner: req.user._id });
    const propertyIds = properties.map(property => property._id);

    // Find all rent invoices for these properties
    let rentInvoices = await RentInvoice.find({ property: { $in: propertyIds } })
      .populate('property', 'address')
      .populate({
        path: 'tenant',
        populate: { path: 'user', select: 'name email' }
      });

    // Auto-flag overdue by dueDate
    const now = new Date();
    rentInvoices = rentInvoices.map(inv => {
      if ((inv.status || 'unpaid') !== 'paid' && inv.dueDate && new Date(inv.dueDate) < now) {
        inv.status = 'late';
      }
      return inv;
    });

    res.json(rentInvoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all rent invoices for a tenant
// @route   GET /api/rent/tenant
// @access  Private/Tenant
const getTenantRentInvoices = async (req, res) => {
  try {
    // Find tenant records for this user
    const tenants = await Tenant.find({ user: req.user._id });
    const tenantIds = tenants.map(tenant => tenant._id);

    // Find all rent invoices for these tenant records
    let rentInvoices = await RentInvoice.find({ tenant: { $in: tenantIds } })
      .populate('property', 'address');

    const now = new Date();
    rentInvoices = rentInvoices.map(inv => {
      if ((inv.status || 'unpaid') !== 'paid' && inv.dueDate && new Date(inv.dueDate) < now) {
        inv.status = 'late';
      }
      return inv;
    });

    res.json(rentInvoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update rent invoice status
// @route   PUT /api/rent/:id
// @access  Private
const updateRentInvoice = async (req, res) => {
  try {
    const rentInvoice = await RentInvoice.findById(req.params.id);

    if (!rentInvoice) {
      return res.status(404).json({ message: 'Rent invoice not found' });
    }

    // Check authorization based on role
    if (req.user.role === 'owner') {
      // Verify property belongs to owner
      const property = await Property.findById(rentInvoice.property);
      if (property.owner.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to update this rent invoice' });
      }
    } else if (req.user.role === 'tenant') {
      // Verify tenant is the one associated with this invoice
      const tenant = await Tenant.findById(rentInvoice.tenant);
      if (tenant.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to update this rent invoice' });
      }
      // Tenants can only update specific fields
      const allowedUpdates = ['paymentMethod', 'proofOfPayment'];
      const requestedUpdates = Object.keys(req.body);
      const isValidOperation = requestedUpdates.every(update => allowedUpdates.includes(update));
      if (!isValidOperation) {
        return res.status(400).json({ message: 'Invalid updates for tenant role' });
      }

      // Auto-mark paid when tenant submits any payment evidence
      const providedPaymentInfo = req.body.paymentMethod || req.body.proofOfPayment;
      if (providedPaymentInfo) {
        rentInvoice.status = 'paid';
        rentInvoice.paymentDate = new Date();
      }
    }

    const {
      status,
      paymentDate,
      paymentMethod,
      proofOfPayment,
      lateFee,
      notes
    } = req.body;

    if (status && req.user.role === 'owner') rentInvoice.status = status;
    if (paymentDate && req.user.role === 'owner') rentInvoice.paymentDate = paymentDate;
    if (paymentMethod) rentInvoice.paymentMethod = paymentMethod;
    if (proofOfPayment) rentInvoice.proofOfPayment = proofOfPayment;
    if (lateFee !== undefined && req.user.role === 'owner') rentInvoice.lateFee = lateFee;
    if (notes) rentInvoice.notes = notes;

    const updatedRentInvoice = await rentInvoice.save();
    res.json(updatedRentInvoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  generateRentInvoice,
  bulkGenerateInvoices,
  getOwnerRentInvoices,
  getTenantRentInvoices,
  updateRentInvoice
};