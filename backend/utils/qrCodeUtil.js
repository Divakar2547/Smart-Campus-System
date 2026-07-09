const QRCode = require('qrcode');

/**
 * Generates a base64-encoded QR code image from data string.
 * @param {string} data - JSON string or plain text to encode
 * @returns {Promise<string>} base64 data URL (image/png)
 */
const generateQRCode = async (data) => {
  try {
    const qrDataURL = await QRCode.toDataURL(data, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.92,
      margin: 1,
      color: {
        dark: '#1e3a5f',  // campus blue
        light: '#ffffff',
      },
      width: 300,
    });
    return qrDataURL;
  } catch (err) {
    console.error('QR Code generation failed:', err.message);
    return '';
  }
};

/**
 * Generates QR code as SVG string (for embedding in HTML emails)
 * @param {string} data
 * @returns {Promise<string>} SVG string
 */
const generateQRCodeSVG = async (data) => {
  try {
    return await QRCode.toString(data, { type: 'svg' });
  } catch (err) {
    console.error('QR SVG generation failed:', err.message);
    return '';
  }
};

/**
 * Build a standard gate-pass QR payload object
 */
const buildGatePassPayload = (request, student) => ({
  requestId: request._id.toString(),
  studentId: student._id.toString(),
  registerNo: student.registerNo,
  type: request.type,
  reason: request.reason,
  issuedAt: new Date().toISOString(),
});

module.exports = { generateQRCode, generateQRCodeSVG, buildGatePassPayload };
