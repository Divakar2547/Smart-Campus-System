const nodemailer = require('nodemailer');

// Create reusable transporter
const createTransporter = () => {
  // In development, log emails to console if SMTP is not configured
  if (process.env.NODE_ENV === 'development' && !process.env.EMAIL_PASS) {
    return {
      sendMail: async (options) => {
        console.log('\n📧 [MOCK EMAIL]');
        console.log('To:', options.to);
        console.log('Subject:', options.subject);
        console.log('Body (text):', options.text || '(HTML only)');
        console.log('─'.repeat(40));
        return { messageId: 'mock-' + Date.now() };
      },
    };
  }

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    tls: { rejectUnauthorized: false },
  });
};

/**
 * Send an email.
 * @param {object} options - { to, subject, html, text }
 */
const sendEmail = async ({ to, subject, html, text }) => {
  const transporter = createTransporter();
  const mailOptions = {
    from: `"Smart Campus System" <${process.env.EMAIL_USER || 'noreply@smartcampus.edu'}>`,
    to,
    subject,
    html,
    text: text || html?.replace(/<[^>]*>/g, '') || '',
  };

  const info = await transporter.sendMail(mailOptions);
  return info;
};

/**
 * Send an OTP / alert SMS mock (logs to console in dev).
 * Replace with Twilio/MSG91 in production.
 */
const sendSMS = async (phone, message) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`\n📱 [MOCK SMS] To: ${phone}`);
    console.log(`Message: ${message}`);
    console.log('─'.repeat(40));
    return { status: 'mock-sent' };
  }
  // TODO: integrate real SMS provider here
  console.warn('SMS provider not configured');
  return null;
};

module.exports = { sendEmail, sendSMS };
