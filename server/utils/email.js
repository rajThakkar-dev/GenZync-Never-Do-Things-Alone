const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // If SMTP not configured, just log to console
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    console.log('📧 Email notification (SMTP not configured, logging instead):');
    console.log(`  To: ${options.to}`);
    console.log(`  Subject: ${options.subject}`);
    console.log(`  Message: ${options.text || 'See HTML body'}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  const message = {
    from: `${process.env.FROM_NAME || 'GenZync'} <${process.env.FROM_EMAIL || 'noreply@genzync.com'}>`,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html
  };

  try {
    await transporter.sendMail(message);
    console.log(`📧 Email sent to ${options.to}`);
  } catch (error) {
    console.error('Email send failed:', error.message);
  }
};

module.exports = sendEmail;
