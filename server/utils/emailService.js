const nodemailer = require('nodemailer');

let transporter = null;

// Initialize Nodemailer transporter
const initTransporter = async () => {
  if (transporter) return transporter;

  const hasConfig = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;

  if (hasConfig) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    console.log(`[Email] Nodemailer configured with SMTP Host: ${process.env.SMTP_HOST}`);
  } else {
    try {
      // Create Ethereal test account for development/testing
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      console.log(`[Email] No SMTP credentials provided. Auto-created Ethereal test mailbox: ${testAccount.user}`);
    } catch (err) {
      console.warn('[Email] Warning: Failed to create Ethereal account, using fallback logger transporter:', err.message);
      // Minimal fallback transporter that logs to console
      transporter = {
        sendMail: async (mailOptions) => {
          console.log('[Email Fallback Log] Simulating send:', mailOptions.subject, 'to:', mailOptions.to);
          return { messageId: 'simulated-' + Date.now() };
        },
      };
    }
  }

  return transporter;
};

/**
 * Send email when user submits a new maintenance request
 */
const sendNewRequestNotification = async ({ request, user, imageAbsoluteUrl }) => {
  try {
    const mailer = await initTransporter();
    const recipient = process.env.MAINTENANCE_TEAM_EMAIL || 'maintenance-dispatch@maintainxpress.com';
    const sender = process.env.SMTP_FROM || '"MaintainXpress Dispatch" <notifications@maintainxpress.com>';

    const priorityBadgeColor =
      request.priority === 'Emergency'
        ? '#ef4444'
        : request.priority === 'High'
        ? '#f97316'
        : request.priority === 'Medium'
        ? '#eab308'
        : '#10b981';

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
        <div style="background: #1e3a8a; padding: 20px; color: #ffffff; text-align: center;">
          <h1 style="margin: 0; font-size: 22px;">MaintainXpress</h1>
          <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.9;">New Maintenance Request Logged</p>
        </div>
        <div style="padding: 24px;">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #f1f5f9; padding-bottom: 12px; margin-bottom: 16px;">
            <span style="font-size: 16px; font-weight: bold; color: #1e293b;">Request ID: ${request.requestId}</span>
            <span style="display: inline-block; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: bold; color: #ffffff; background-color: ${priorityBadgeColor};">
              ${request.priority} Priority
            </span>
          </div>
          
          <h2 style="font-size: 18px; color: #0f172a; margin-top: 0;">${request.title}</h2>
          <p style="color: #475569; font-size: 14px; line-height: 1.5;">${request.description}</p>
          
          <div style="background: #f8fafc; border-radius: 6px; padding: 14px; margin: 18px 0; font-size: 13px; color: #334155;">
            <p style="margin: 4px 0;"><strong>Category:</strong> ${request.category}</p>
            <p style="margin: 4px 0;"><strong>Location:</strong> ${request.location}</p>
            <p style="margin: 4px 0;"><strong>Reporter:</strong> ${user.name} (${user.role})</p>
            <p style="margin: 4px 0;"><strong>Contact Phone:</strong> ${user.phone}</p>
            <p style="margin: 4px 0;"><strong>Reporter Email:</strong> ${user.email}</p>
            <p style="margin: 4px 0;"><strong>Property / Building:</strong> ${user.propertyName}</p>
          </div>

          ${
            imageAbsoluteUrl
              ? `<div style="margin: 16px 0;">
                  <p style="font-size: 13px; font-weight: bold; color: #334155; margin-bottom: 8px;">Attached Photograph:</p>
                  <img src="${imageAbsoluteUrl}" alt="Issue photo" style="max-width: 100%; border-radius: 6px; border: 1px solid #e2e8f0; display: block;" />
                </div>`
              : ''
          }

          <div style="margin-top: 24px; text-align: center;">
            <p style="font-size: 12px; color: #94a3b8; margin: 0;">
              This notification was generated automatically by MaintainXpress.
            </p>
          </div>
        </div>
      </div>
    `;

    const info = await mailer.sendMail({
      from: sender,
      to: recipient,
      subject: `[${request.priority}] New Maintenance Request: ${request.requestId} - ${request.title}`,
      html: html,
    });

    console.log(`[Email] Maintenance alert dispatched. MessageId: ${info.messageId}`);
    const previewUrl = nodemailer.getTestMessageUrl ? nodemailer.getTestMessageUrl(info) : null;
    if (previewUrl) {
      console.log(`[Email Preview URL]: ${previewUrl}`);
    }
    return { success: true, messageId: info.messageId, previewUrl };
  } catch (err) {
    console.error('[Email Error] Failed to send maintenance alert:', err.message);
    return { success: false, error: err.message };
  }
};

/**
 * Send email when maintenance team updates request status or assigns technician
 */
const sendStatusUpdateNotification = async ({ request, user, technician, updateType, remarkText }) => {
  try {
    const mailer = await initTransporter();
    const sender = process.env.SMTP_FROM || '"MaintainXpress Support" <support@maintainxpress.com>';

    let subject = `Update on your maintenance request ${request.requestId}: Status is ${request.status}`;
    let highlightBox = '';

    if (updateType === 'assigned' && technician) {
      subject = `Technician Assigned to your maintenance request ${request.requestId}`;
      highlightBox = `
        <div style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 12px; margin: 16px 0; border-radius: 4px;">
          <p style="margin: 0; font-size: 14px; color: #1e3a8a; font-weight: bold;">Technician Assigned:</p>
          <p style="margin: 4px 0 0 0; font-size: 14px; color: #1e40af;">
            ${technician.name} (${technician.specialization}) - Phone: ${technician.phone}
          </p>
        </div>
      `;
    } else if (request.status === 'Completed') {
      subject = `Maintenance Request ${request.requestId} has been Completed`;
      highlightBox = `
        <div style="background: #f0fdf4; border-left: 4px solid #22c55e; padding: 12px; margin: 16px 0; border-radius: 4px;">
          <p style="margin: 0; font-size: 14px; color: #166534; font-weight: bold;">Maintenance Completed</p>
          <p style="margin: 4px 0 0 0; font-size: 13px; color: #15803d;">
            The reported maintenance issue has been successfully resolved by our facility team.
          </p>
        </div>
      `;
    }

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
        <div style="background: #1e3a8a; padding: 20px; color: #ffffff; text-align: center;">
          <h1 style="margin: 0; font-size: 22px;">MaintainXpress</h1>
          <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.9;">Request Status Update</p>
        </div>
        <div style="padding: 24px;">
          <p style="font-size: 15px; color: #334155;">Hello <strong>${user.name}</strong>,</p>
          <p style="font-size: 14px; color: #475569; line-height: 1.5;">
            There has been an update regarding your maintenance request <strong>${request.requestId}</strong> (<em>${request.title}</em>).
          </p>

          <div style="background: #f8fafc; border-radius: 6px; padding: 14px; margin: 16px 0; font-size: 13px;">
            <p style="margin: 4px 0;"><strong>Current Status:</strong> <span style="font-weight: bold; color: #2563eb;">${request.status}</span></p>
            <p style="margin: 4px 0;"><strong>Category:</strong> ${request.category}</p>
            <p style="margin: 4px 0;"><strong>Location:</strong> ${request.location}</p>
          </div>

          ${highlightBox}

          ${
            remarkText
              ? `<div style="background: #fffbeb; border-left: 4px solid #f59e0b; padding: 12px; margin: 16px 0; border-radius: 4px;">
                  <p style="margin: 0; font-size: 13px; color: #92400e; font-weight: bold;">Maintenance Team Remark:</p>
                  <p style="margin: 4px 0 0 0; font-size: 13px; color: #78350f;">"${remarkText}"</p>
                </div>`
              : ''
          }

          <p style="font-size: 13px; color: #64748b; margin-top: 20px;">
            You can view the full progress history anytime on your MaintainXpress dashboard.
          </p>
        </div>
      </div>
    `;

    const info = await mailer.sendMail({
      from: sender,
      to: user.email,
      subject: subject,
      html: html,
    });

    console.log(`[Email] Status update sent to ${user.email}. MessageId: ${info.messageId}`);
    const previewUrl = nodemailer.getTestMessageUrl ? nodemailer.getTestMessageUrl(info) : null;
    if (previewUrl) {
      console.log(`[Email Preview URL]: ${previewUrl}`);
    }
    return { success: true, messageId: info.messageId, previewUrl };
  } catch (err) {
    console.error('[Email Error] Failed to send status update email:', err.message);
    return { success: false, error: err.message };
  }
};

module.exports = {
  sendNewRequestNotification,
  sendStatusUpdateNotification,
};
