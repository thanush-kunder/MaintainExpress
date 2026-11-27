const MaintenanceRequest = require('../models/MaintenanceRequest');
const Technician = require('../models/Technician');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { generateRequestId } = require('../utils/idGenerator');
const { sendNewRequestNotification, sendStatusUpdateNotification } = require('../utils/emailService');

// @desc    Submit a new maintenance request
// @route   POST /api/requests
// @access  Private (Resident/Student/Employee/Manager)
const createRequest = async (req, res) => {
  try {
    const { title, category, description, location, priority } = req.body;

    if (!title || !category || !description || !location) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all mandatory fields: Title, Category, Description, and Location.',
      });
    }

    const requestId = await generateRequestId();

    // Check if an image was uploaded
    let imageUrl = '';
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const newRequest = await MaintenanceRequest.create({
      requestId,
      user: req.user._id,
      title: title.trim(),
      category,
      description: description.trim(),
      location: location.trim(),
      priority: priority || 'Medium',
      imageUrl,
      status: 'Pending',
      timeline: [
        {
          status: 'Pending',
          updatedBy: req.user.name,
          timestamp: new Date(),
          note: `Request raised by ${req.user.name} (${req.user.propertyName || 'Property'}).`,
        },
      ],
    });

    // Populate user details for return & email
    const populatedRequest = await MaintenanceRequest.findById(newRequest._id).populate(
      'user',
      'name email phone propertyName unitNumber role'
    );

    // Create in-app notification for the user
    await Notification.create({
      user: req.user._id,
      message: `Your maintenance request ${requestId} ("${title}") has been registered and is Pending review.`,
      type: 'request_created',
      relatedRequestId: requestId,
    });

    // Send email alert to maintenance team asynchronously
    const host = req.get('host');
    const protocol = req.protocol;
    const imageAbsoluteUrl = imageUrl ? `${protocol}://${host}${imageUrl}` : '';

    sendNewRequestNotification({
      request: populatedRequest,
      user: req.user,
      imageAbsoluteUrl,
    }).catch((emailErr) => console.error('[Email Worker Error]:', emailErr));

    res.status(201).json({
      success: true,
      message: `Maintenance request ${requestId} submitted successfully.`,
      request: populatedRequest,
    });
  } catch (error) {
    console.error('[Create Request Error]:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit maintenance request.',
    });
  }
};

// @desc    Get logged-in user's maintenance requests
// @route   GET /api/requests/my
// @access  Private
const getMyRequests = async (req, res) => {
  try {
    const { status, category, priority, search } = req.query;
    const query = { user: req.user._id };

    if (status && status !== 'All') query.status = status;
    if (category && category !== 'All') query.category = category;
    if (priority && priority !== 'All') query.priority = priority;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { requestId: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    const requests = await MaintenanceRequest.find(query)
      .populate('assignedTechnician', 'name email phone specialization availability rating')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all maintenance requests (Manager only)
// @route   GET /api/requests
// @access  Private (Manager)
const getAllRequests = async (req, res) => {
  try {
    const { status, category, priority, search } = req.query;
    const query = {};

    if (status && status !== 'All') query.status = status;
    if (category && category !== 'All') query.category = category;
    if (priority && priority !== 'All') query.priority = priority;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { requestId: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const requests = await MaintenanceRequest.find(query)
      .populate('user', 'name email phone propertyName unitNumber role')
      .populate('assignedTechnician', 'name email phone specialization availability rating')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single request details by ID or RequestID
// @route   GET /api/requests/:id
// @access  Private
const getRequestById = async (req, res) => {
  try {
    const { id } = req.params;
    let request;

    if (id.startsWith('MXP-')) {
      request = await MaintenanceRequest.findOne({ requestId: id });
    } else {
      request = await MaintenanceRequest.findById(id);
    }

    if (!request) {
      return res.status(404).json({ success: false, message: 'Maintenance request not found.' });
    }

    // Role-based protection: non-managers can only inspect their own request
    if (req.user.role !== 'manager' && request.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You can only view your own maintenance requests.',
      });
    }

    await request.populate('user', 'name email phone propertyName unitNumber role');
    await request.populate('assignedTechnician', 'name email phone specialization availability rating');

    res.status(200).json({
      success: true,
      request,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Assign a technician to a request
// @route   PUT /api/requests/:id/assign
// @access  Private (Manager)
const assignTechnician = async (req, res) => {
  try {
    const { id } = req.params;
    const { technicianId } = req.body;

    if (!technicianId) {
      return res.status(400).json({ success: false, message: 'Please select a technician to assign.' });
    }

    const request = await MaintenanceRequest.findById(id).populate('user');
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    const technician = await Technician.findById(technicianId);
    if (!technician) {
      return res.status(404).json({ success: false, message: 'Technician not found.' });
    }

    // If previously assigned to another technician, adjust counts
    if (request.assignedTechnician && request.assignedTechnician.toString() !== technicianId) {
      await Technician.findByIdAndUpdate(request.assignedTechnician, {
        $inc: { activeTickets: -1 },
      });
    }

    request.assignedTechnician = technician._id;
    request.assignedAt = new Date();
    request.status = 'Assigned';

    request.timeline.push({
      status: 'Assigned',
      updatedBy: req.user.name,
      timestamp: new Date(),
      note: `Assigned to technician ${technician.name} (${technician.specialization}).`,
    });

    await request.save();

    // Increment technician workload
    technician.activeTickets = (technician.activeTickets || 0) + 1;
    await technician.save();

    // Notify resident via In-App Notification
    await Notification.create({
      user: request.user._id,
      message: `Technician ${technician.name} has been assigned to your request ${request.requestId} ("${request.title}").`,
      type: 'technician_assigned',
      relatedRequestId: request.requestId,
    });

    // Send email to user
    sendStatusUpdateNotification({
      request,
      user: request.user,
      technician,
      updateType: 'assigned',
    }).catch((e) => console.error('[Email Update Error]:', e));

    const updatedRequest = await MaintenanceRequest.findById(id)
      .populate('user', 'name email phone propertyName unitNumber role')
      .populate('assignedTechnician', 'name email phone specialization availability rating');

    res.status(200).json({
      success: true,
      message: `Technician ${technician.name} assigned successfully.`,
      request: updatedRequest,
    });
  } catch (error) {
    console.error('[Assign Technician Error]:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update request status
// @route   PUT /api/requests/:id/status
// @access  Private (Manager)
const updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    const validStatuses = ['Pending', 'Assigned', 'In Progress', 'Completed', 'Rejected', 'Cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const request = await MaintenanceRequest.findById(id)
      .populate('user')
      .populate('assignedTechnician');

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    const previousStatus = request.status;
    request.status = status;

    if (status === 'Completed') {
      request.completedAt = new Date();
      // Decrement technician activeTickets if completed
      if (request.assignedTechnician) {
        await Technician.findByIdAndUpdate(request.assignedTechnician._id, {
          $inc: { activeTickets: -1 },
        });
      }
    }

    request.timeline.push({
      status: status,
      updatedBy: req.user.name,
      timestamp: new Date(),
      note: note || `Status updated from "${previousStatus}" to "${status}" by ${req.user.name}.`,
    });

    await request.save();

    // Create in-app notification for resident
    await Notification.create({
      user: request.user._id,
      message: `Status of your request ${request.requestId} ("${request.title}") was updated to "${status}".`,
      type: 'status_changed',
      relatedRequestId: request.requestId,
    });

    // Send email update to resident
    sendStatusUpdateNotification({
      request,
      user: request.user,
      technician: request.assignedTechnician,
      updateType: 'status_changed',
      remarkText: note,
    }).catch((e) => console.error('[Email Update Error]:', e));

    const updatedRequest = await MaintenanceRequest.findById(id)
      .populate('user', 'name email phone propertyName unitNumber role')
      .populate('assignedTechnician', 'name email phone specialization availability rating');

    res.status(200).json({
      success: true,
      message: `Request status successfully updated to "${status}".`,
      request: updatedRequest,
    });
  } catch (error) {
    console.error('[Update Status Error]:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add remark to request
// @route   POST /api/requests/:id/remarks
// @access  Private
const addRemark = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Remark text cannot be empty.' });
    }

    const request = await MaintenanceRequest.findById(id).populate('user');
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    // Role check: non-managers can only remark on their own request
    if (req.user.role !== 'manager' && request.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    const remark = {
      text: text.trim(),
      addedBy: req.user.name,
      role: req.user.role,
      createdAt: new Date(),
    };

    request.remarks.push(remark);
    await request.save();

    // If manager added remark, notify the user
    if (req.user.role === 'manager') {
      await Notification.create({
        user: request.user._id,
        message: `Maintenance team added a note to request ${request.requestId}: "${text.trim().slice(0, 80)}..."`,
        type: 'remark_added',
        relatedRequestId: request.requestId,
      });

      sendStatusUpdateNotification({
        request,
        user: request.user,
        technician: null,
        updateType: 'remark',
        remarkText: text.trim(),
      }).catch((e) => console.error('[Email Remark Error]:', e));
    }

    res.status(200).json({
      success: true,
      message: 'Remark added successfully.',
      remarks: request.remarks,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get dashboard metrics & summary
// @route   GET /api/requests/stats/overview
// @access  Private
const getDashboardStats = async (req, res) => {
  try {
    const isManagerRole = req.user.role === 'manager';
    const baseQuery = isManagerRole ? {} : { user: req.user._id };

    const total = await MaintenanceRequest.countDocuments(baseQuery);
    const pending = await MaintenanceRequest.countDocuments({ ...baseQuery, status: 'Pending' });
    const assigned = await MaintenanceRequest.countDocuments({ ...baseQuery, status: 'Assigned' });
    const inProgress = await MaintenanceRequest.countDocuments({ ...baseQuery, status: 'In Progress' });
    const completed = await MaintenanceRequest.countDocuments({ ...baseQuery, status: 'Completed' });
    const emergency = await MaintenanceRequest.countDocuments({ ...baseQuery, priority: 'Emergency', status: { $ne: 'Completed' } });

    // Category distribution for dashboard visual charts
    const categoryStats = await MaintenanceRequest.aggregate([
      { $match: baseQuery },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Priority distribution
    const priorityStats = await MaintenanceRequest.aggregate([
      { $match: baseQuery },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);

    // Latest 5 activities
    const recentRequests = await MaintenanceRequest.find(baseQuery)
      .populate('user', 'name email propertyName')
      .populate('assignedTechnician', 'name specialization')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      stats: {
        total,
        pending,
        assigned,
        inProgress,
        completed,
        emergency,
      },
      categoryStats,
      priorityStats,
      recentRequests,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  assignTechnician,
  updateStatus,
  addRemark,
  getDashboardStats,
};
