const nodemailer = require('nodemailer');

const createTransporter = async () => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('No email SMTP credentials found in .env. Creating a test SMTP server using Ethereal...');
    try {
      const testAccount = await nodemailer.createTestAccount();
      return nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
    } catch (err) {
      console.warn('Failed to create Ethereal SMTP account. Falling back to a console-log mailer.');
      return {
        sendMail: (options) => {
          console.log(`[MOCK EMAIL SENT] To: ${options.to}, Subject: ${options.subject}, Body: ${options.text || options.html}`);
          return Promise.resolve({ messageId: 'mock-id-' + Date.now() });
        }
      };
    }
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_PORT === '465',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

const sendNotificationEmail = async ({ to, subject, html }) => {
  try {
    const transporter = await createTransporter();
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || '"The Curious Creators" <noreply@thecuriouscreators.com>',
      to,
      subject,
      html
    });
    console.log(`Notification email sent successfully: ${info.messageId}`);
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log(`Preview URL: ${previewUrl}`);
    }
    return info;
  } catch (error) {
    console.error('Email sending failed:', error);
  }
};

module.exports = { sendNotificationEmail };
