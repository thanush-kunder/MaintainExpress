const User = require('../models/User');
const Technician = require('../models/Technician');
const MaintenanceRequest = require('../models/MaintenanceRequest');
const Notification = require('../models/Notification');

const initialTechnicians = [
  {
    name: 'Carlos Vance',
    email: 'carlos.vance@maintainxpress.internal',
    phone: '+1 (555) 101-2001',
    specialization: 'Electrical',
    availability: 'Available',
    activeTickets: 0,
    rating: 4.9,
  },
  {
    name: 'Dave Miller',
    email: 'dave.miller@maintainxpress.internal',
    phone: '+1 (555) 101-2002',
    specialization: 'Plumbing',
    availability: 'Available',
    activeTickets: 0,
    rating: 4.8,
  },
  {
    name: 'Priya Sharma',
    email: 'priya.sharma@maintainxpress.internal',
    phone: '+1 (555) 101-2003',
    specialization: 'Internet / Wi-Fi',
    availability: 'Available',
    activeTickets: 0,
    rating: 4.95,
  },
  {
    name: 'Marcus Bennett',
    email: 'marcus.bennett@maintainxpress.internal',
    phone: '+1 (555) 101-2004',
    specialization: 'Air Conditioning',
    availability: 'Available',
    activeTickets: 0,
    rating: 4.75,
  },
  {
    name: 'Elena Rostova',
    email: 'elena.rostova@maintainxpress.internal',
    phone: '+1 (555) 101-2005',
    specialization: 'Furniture',
    availability: 'Available',
    activeTickets: 0,
    rating: 4.85,
  },
  {
    name: 'Liam O\'Connor',
    email: 'liam.oconnor@maintainxpress.internal',
    phone: '+1 (555) 101-2006',
    specialization: 'Security',
    availability: 'Available',
    activeTickets: 0,
    rating: 4.9,
  },
  {
    name: 'Samira Khan',
    email: 'samira.khan@maintainxpress.internal',
    phone: '+1 (555) 101-2007',
    specialization: 'Cleaning',
    availability: 'Available',
    activeTickets: 0,
    rating: 4.8,
  },
];

const seedDatabase = async () => {
  try {
    const techCount = await Technician.countDocuments();
    if (techCount === 0) {
      console.log('[Seed] Seeding default technicians...');
      await Technician.insertMany(initialTechnicians);
      console.log('[Seed] 7 Technicians seeded successfully.');
    }

    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('[Seed] Seeding demo accounts (Manager & Resident)...');
      
      const manager = await User.create({
        name: 'Alex Morgan (Facility Manager)',
        email: 'manager@maintainxpress.com',
        password: 'Password123!',
        phone: '+1 (555) 234-5678',
        role: 'manager',
        propertyName: 'Skyline Heights Complex',
        unitNumber: 'Management Suite 101',
      });

      const resident = await User.create({
        name: 'Sarah Jenkins',
        email: 'resident@maintainxpress.com',
        password: 'Password123!',
        phone: '+1 (555) 876-5432',
        role: 'resident',
        propertyName: 'Skyline Heights Complex',
        unitNumber: 'Apt 4B',
      });

      // Also seed 2 starter demo requests for Sarah so the dashboard has rich initial data
      const techDave = await Technician.findOne({ specialization: 'Plumbing' });
      
      const request1 = await MaintenanceRequest.create({
        requestId: 'MXP-4821',
        user: resident._id,
        title: 'Master Bathroom Sink Pipe Leak',
        category: 'Plumbing',
        description: 'Persistent water leaking beneath the washbasin pipe whenever the hot water tap is running. Has formed a small pool inside the vanity cabinet.',
        location: 'Apt 4B - Master Bathroom',
        priority: 'High',
        status: 'Assigned',
        assignedTechnician: techDave ? techDave._id : null,
        assignedAt: new Date(Date.now() - 3600000 * 4),
        remarks: [
          {
            text: 'Technician Dave dispatched with replacement 32mm trap kit.',
            addedBy: 'Alex Morgan',
            role: 'manager',
            createdAt: new Date(Date.now() - 3600000 * 3),
          },
        ],
        timeline: [
          {
            status: 'Pending',
            updatedBy: 'System',
            timestamp: new Date(Date.now() - 3600000 * 5),
            note: 'Issue submitted by Sarah Jenkins.',
          },
          {
            status: 'Assigned',
            updatedBy: 'Alex Morgan',
            timestamp: new Date(Date.now() - 3600000 * 4),
            note: 'Assigned to technician Dave Miller.',
          },
        ],
      });

      if (techDave) {
        techDave.activeTickets = 1;
        await techDave.save();
      }

      const request2 = await MaintenanceRequest.create({
        requestId: 'MXP-4822',
        user: resident._id,
        title: 'Corridor Smart Lighting Flickering',
        category: 'Electrical',
        description: 'The ceiling recessed LED panel in the hallway outside apartment 4B is constantly flickering and buzzing intermittently.',
        location: 'Floor 4 - Main Corridor East',
        priority: 'Medium',
        status: 'Pending',
        remarks: [],
        timeline: [
          {
            status: 'Pending',
            updatedBy: 'System',
            timestamp: new Date(Date.now() - 3600000 * 2),
            note: 'Request logged and queued for inspection.',
          },
        ],
      });

      // Seed initial notifications for the resident
      await Notification.create({
        user: resident._id,
        message: 'Your request MXP-4821 (Master Bathroom Sink Pipe Leak) has been assigned to technician Dave Miller.',
        type: 'technician_assigned',
        relatedRequestId: 'MXP-4821',
        isRead: false,
      });

      await Notification.create({
        user: resident._id,
        message: 'Your request MXP-4822 (Corridor Smart Lighting Flickering) was successfully submitted.',
        type: 'request_created',
        relatedRequestId: 'MXP-4822',
        isRead: true,
      });

      console.log('[Seed] Demo accounts and sample requests seeded successfully.');
    }
  } catch (err) {
    console.error('[Seed] Error seeding data:', err.message);
  }
};

module.exports = { seedDatabase };
