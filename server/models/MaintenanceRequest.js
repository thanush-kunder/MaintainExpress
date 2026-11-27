const mongoose = require('mongoose');

const remarkSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    addedBy: { type: String, required: true },
    role: { type: String, default: 'manager' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const timelineSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    updatedBy: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    note: { type: String, default: '' },
  },
  { _id: false }
);

const maintenanceRequestSchema = new mongoose.Schema(
  {
    requestId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Issue title is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Issue category is required'],
      enum: [
        'Electrical',
        'Plumbing',
        'Internet / Wi-Fi',
        'Cleaning',
        'Furniture',
        'Air Conditioning',
        'Water Supply',
        'Security',
        'Other',
      ],
    },
    description: {
      type: String,
      required: [true, 'Detailed description is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location / Room / Apartment number is required'],
      trim: true,
    },
    priority: {
      type: String,
      required: true,
      enum: ['Low', 'Medium', 'High', 'Emergency'],
      default: 'Medium',
    },
    imageUrl: {
      type: String,
      default: '',
    },
    assignedTechnician: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Technician',
      default: null,
    },
    assignedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['Pending', 'Assigned', 'In Progress', 'Completed', 'Rejected', 'Cancelled'],
      default: 'Pending',
    },
    remarks: [remarkSchema],
    timeline: [timelineSchema],
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save to auto initialize timeline if empty
maintenanceRequestSchema.pre('save', function (next) {
  if (this.isNew && (!this.timeline || this.timeline.length === 0)) {
    this.timeline = [
      {
        status: 'Pending',
        updatedBy: 'System',
        timestamp: new Date(),
        note: 'Maintenance request submitted successfully.',
      },
    ];
  }
  next();
});

module.exports = mongoose.model('MaintenanceRequest', maintenanceRequestSchema);
