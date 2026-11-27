const MaintenanceRequest = require('../models/MaintenanceRequest');

/**
 * Generate a unique, professional request ID (e.g. MXP-5912)
 */
const generateRequestId = async () => {
  let isUnique = false;
  let code = '';

  while (!isUnique) {
    const randomNum = Math.floor(1000 + Math.random() * 9000); // 4-digit number
    code = `MXP-${randomNum}`;
    const existing = await MaintenanceRequest.findOne({ requestId: code });
    if (!existing) {
      isUnique = true;
    }
  }

  return code;
};

module.exports = { generateRequestId };
