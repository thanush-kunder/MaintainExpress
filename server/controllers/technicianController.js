const Technician = require('../models/Technician');
const MaintenanceRequest = require('../models/MaintenanceRequest');

// @desc    Get all technicians
// @route   GET /api/technicians
// @access  Private (Manager or Authenticated)
const getTechnicians = async (req, res) => {
  try {
    const { specialization, availability } = req.query;
    const query = {};

    if (specialization && specialization !== 'All') query.specialization = specialization;
    if (availability && availability !== 'All') query.availability = availability;

    const technicians = await Technician.find(query).sort({ availability: 1, activeTickets: 1, name: 1 });

    res.status(200).json({
      success: true,
      count: technicians.length,
      technicians,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single technician by ID
// @route   GET /api/technicians/:id
// @access  Private
const getTechnicianById = async (req, res) => {
  try {
    const technician = await Technician.findById(req.params.id);
    if (!technician) {
      return res.status(404).json({ success: false, message: 'Technician not found.' });
    }

    const assignedRequests = await MaintenanceRequest.find({ assignedTechnician: req.params.id })
      .populate('user', 'name propertyName')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      technician,
      assignedRequests,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add new technician
// @route   POST /api/technicians
// @access  Private (Manager)
const createTechnician = async (req, res) => {
  try {
    const { name, email, phone, specialization, availability } = req.body;

    if (!name || !email || !phone || !specialization) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, phone, and specialization are required.',
      });
    }

    const technician = await Technician.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      specialization,
      availability: availability || 'Available',
    });

    res.status(201).json({
      success: true,
      message: 'Technician profile registered successfully.',
      technician,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update technician details / availability
// @route   PUT /api/technicians/:id
// @access  Private (Manager)
const updateTechnician = async (req, res) => {
  try {
    const technician = await Technician.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!technician) {
      return res.status(404).json({ success: false, message: 'Technician not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'Technician updated successfully.',
      technician,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getTechnicians,
  getTechnicianById,
  createTechnician,
  updateTechnician,
};
