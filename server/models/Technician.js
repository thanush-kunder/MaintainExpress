const mongoose = require('mongoose');

const technicianSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Technician name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Technician email is required'],
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Technician phone is required'],
      trim: true,
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      enum: [
        'Electrical',
        'Plumbing',
        'Internet / Wi-Fi',
        'Cleaning',
        'Furniture',
        'Air Conditioning',
        'Water Supply',
        'Security',
        'General Maintenance'
      ],
      default: 'General Maintenance',
    },
    availability: {
      type: String,
      enum: ['Available', 'Busy', 'On Leave'],
      default: 'Available',
    },
    activeTickets: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      default: 4.8,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Technician', technicianSchema);
