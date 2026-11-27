// Comprehensive Workflow & QA Verification Script for MaintainXpress
const http = require('http');

const request = (options, postData = null) => {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });

    req.on('error', (err) => reject(err));

    if (postData) {
      if (typeof postData === 'object') {
        req.setHeader('Content-Type', 'application/json');
        req.write(JSON.stringify(postData));
      } else {
        req.write(postData);
      }
    }
    req.end();
  });
};

const runTests = async () => {
  console.log('--- Starting MaintainXpress Comprehensive QA Verification ---');
  let testsPassed = 0;
  let testsFailed = 0;

  const assert = (condition, message) => {
    if (condition) {
      console.log(`[PASS] ${message}`);
      testsPassed++;
    } else {
      console.error(`[FAIL] ${message}`);
      testsFailed++;
    }
  };

  try {
    // 1. Health check
    console.log('\n1. Checking Health Check endpoint...');
    const health = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/health',
      method: 'GET',
    });
    assert(health.status === 200 && health.data.status === 'healthy', 'Backend health check OK');

    // 2. Manager Login
    console.log('\n2. Testing Facility Manager Login...');
    const managerLogin = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
      },
      {
        email: 'manager@maintainxpress.com',
        password: 'Password123!',
      }
    );
    assert(managerLogin.status === 200 && managerLogin.data.success, 'Manager logged in successfully');
    const managerToken = managerLogin.data.token;
    assert(managerLogin.data.user.role === 'manager', 'Manager role confirmed');

    // 3. User Registration
    console.log('\n3. Testing New User Registration...');
    const testEmail = `tenant_${Date.now()}@testbuilding.com`;
    const registerRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/register',
        method: 'POST',
      },
      {
        name: 'Jordan Miller',
        email: testEmail,
        password: 'SecurePassword123!',
        confirmPassword: 'SecurePassword123!',
        phone: '+1 (555) 999-1234',
        role: 'resident',
        propertyName: 'Sunset Heights Residences',
        unitNumber: 'Apartment 702',
      }
    );
    assert(registerRes.status === 201 && registerRes.data.success, 'New resident registered successfully');
    const residentToken = registerRes.data.token;
    const residentUser = registerRes.data.user;

    // 4. Duplicate Registration Prevention
    console.log('\n4. Testing Duplicate Email Rejection...');
    const duplicateRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/register',
        method: 'POST',
      },
      {
        name: 'Jordan Duplicate',
        email: testEmail,
        password: 'SecurePassword123!',
        confirmPassword: 'SecurePassword123!',
        phone: '+1 (555) 999-1234',
        role: 'resident',
        propertyName: 'Sunset Heights Residences',
      }
    );
    assert(duplicateRes.status === 409, 'Duplicate registration correctly rejected with 409 Conflict');

    // 5. Submit Maintenance Request
    console.log('\n5. Testing Maintenance Request Submission...');
    const newRequestRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/requests',
        method: 'POST',
        headers: {
          Authorization: `Bearer ${residentToken}`,
        },
      },
      {
        title: 'Central Air Conditioner Not Cooling & Rattling',
        category: 'Air Conditioning',
        description: 'AC unit is blowing lukewarm air with loud rattling vibrations when compressor kicks on.',
        location: 'Apartment 702 - Living Room',
        priority: 'High',
      }
    );
    assert(newRequestRes.status === 201 && newRequestRes.data.success, 'Maintenance request created successfully');
    const createdReq = newRequestRes.data.request;
    const createdRequestId = createdReq.requestId;
    assert(createdReq.status === 'Pending', 'Initial status set to Pending');
    assert(createdRequestId.startsWith('MXP-'), `Unique Request ID assigned (${createdRequestId})`);

    // 6. User Views Their Requests
    console.log('\n6. Testing My Requests retrieval...');
    const myRequests = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/requests/my',
      method: 'GET',
      headers: { Authorization: `Bearer ${residentToken}` },
    });
    assert(myRequests.status === 200 && myRequests.data.requests.length >= 1, 'Resident retrieved their submitted requests');

    // 7. Check In-App Notification generated for submission
    console.log('\n7. Testing In-App Notification Generation on Submission...');
    const notifs1 = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/notifications',
      method: 'GET',
      headers: { Authorization: `Bearer ${residentToken}` },
    });
    assert(notifs1.status === 200 && notifs1.data.unreadCount >= 1, 'Resident received in-app submission alert');

    // 8. Manager Views Incoming Queue & Technicians
    console.log('\n8. Testing Manager Overview & Technicians List...');
    const allRequests = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/requests',
      method: 'GET',
      headers: { Authorization: `Bearer ${managerToken}` },
    });
    assert(allRequests.status === 200 && allRequests.data.requests.length >= 3, 'Manager retrieved full facility maintenance queue');

    const techniciansList = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/technicians',
      method: 'GET',
      headers: { Authorization: `Bearer ${managerToken}` },
    });
    assert(techniciansList.status === 200 && techniciansList.data.technicians.length >= 7, 'Technicians roster retrieved successfully');
    const acTechnician = techniciansList.data.technicians.find((t) => t.specialization === 'Air Conditioning') || techniciansList.data.technicians[0];

    // 9. Manager Assigns Technician
    console.log(`\n9. Testing Manager Assigning Technician (${acTechnician.name})...`);
    const assignRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: `/api/requests/${createdReq._id}/assign`,
        method: 'PUT',
        headers: { Authorization: `Bearer ${managerToken}` },
      },
      {
        technicianId: acTechnician._id,
      }
    );
    assert(assignRes.status === 200 && assignRes.data.success, 'Specialist technician assigned successfully');
    assert(assignRes.data.request.status === 'Assigned', 'Status transitioned to Assigned');

    // 10. Manager Updates Status to In Progress and Adds Remark
    console.log('\n10. Testing Status Update to "In Progress"...');
    const statusUpdateRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: `/api/requests/${createdReq._id}/status`,
        method: 'PUT',
        headers: { Authorization: `Bearer ${managerToken}` },
      },
      {
        status: 'In Progress',
        note: 'Technician on site inspecting capacitor and fan motor assembly.',
      }
    );
    assert(statusUpdateRes.status === 200 && statusUpdateRes.data.request.status === 'In Progress', 'Request transitioned to In Progress');

    // 11. Resident Remark Addition
    console.log('\n11. Testing Resident Remark Threading...');
    const remarkRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: `/api/requests/${createdReq._id}/remarks`,
        method: 'POST',
        headers: { Authorization: `Bearer ${residentToken}` },
      },
      {
        text: 'Thank you for dispatching so quickly! I am home to let the technician inside.',
      }
    );
    assert(remarkRes.status === 200 && remarkRes.data.remarks.length >= 1, 'Remark recorded successfully');

    // 12. Manager Completes the Work Order
    console.log('\n12. Testing Work Order Completion...');
    const completionRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: `/api/requests/${createdReq._id}/status`,
        method: 'PUT',
        headers: { Authorization: `Bearer ${managerToken}` },
      },
      {
        status: 'Completed',
        note: 'Replaced faulty run capacitor and lubricated fan bearings. Cooling verified at 68°F.',
      }
    );
    assert(completionRes.status === 200 && completionRes.data.request.status === 'Completed', 'Work order marked as Completed');

    // 13. Verify Tracking Endpoint & Timeline
    console.log(`\n13. Testing Public / Resident Tracking by ID (${createdRequestId})...`);
    const trackRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: `/api/requests/${createdRequestId}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${residentToken}` },
    });
    assert(trackRes.status === 200 && trackRes.data.request.status === 'Completed', 'Request tracked accurately by Request ID');
    assert(trackRes.data.request.timeline.length >= 4, 'Full 4-stage lifecycle timeline populated with timestamps');

    // 14. In-App Notifications check after status changes
    console.log('\n14. Checking In-App Notifications delivery...');
    const notifs2 = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/notifications',
      method: 'GET',
      headers: { Authorization: `Bearer ${residentToken}` },
    });
    assert(notifs2.status === 200 && notifs2.data.notifications.length >= 3, 'Resident received multiple lifecycle in-app notifications');

    // Mark all read
    const markReadRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/notifications/read-all',
      method: 'PUT',
      headers: { Authorization: `Bearer ${residentToken}` },
    });
    assert(markReadRes.status === 200, 'All in-app notifications marked as read successfully');

    // 15. Dashboard Overview Stats
    console.log('\n15. Testing Dashboard Overview Stats Calculation...');
    const statsRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/requests/stats/overview',
      method: 'GET',
      headers: { Authorization: `Bearer ${residentToken}` },
    });
    assert(statsRes.status === 200 && statsRes.data.stats.total >= 1, 'Dashboard stats calculated correctly');
    assert(Array.isArray(statsRes.data.categoryStats), 'Category stats aggregation functioning');

    // Summary
    console.log('\n======================================================');
    console.log(` QA Verification Summary: ${testsPassed} PASSED, ${testsFailed} FAILED`);
    console.log('======================================================');

    process.exit(testsFailed === 0 ? 0 : 1);
  } catch (err) {
    console.error('Test execution threw an unhandled error:', err);
    process.exit(1);
  }
};

runTests();
