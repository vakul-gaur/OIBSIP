const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const sendVerificationEmail = async (email, name, token) => {
  const transporter = createTransporter();
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;

  await transporter.sendMail({
    from: `"🍕 Pizza App" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Verify Your Email - Pizza App',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #fff;">
        <h1 style="color: #e53e3e; text-align: center;">🍕 Pizza App</h1>
        <h2>Hello ${name}!</h2>
        <p>Welcome to Pizza App! Please verify your email address to get started.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verifyUrl}" style="background: #e53e3e; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 16px;">
            Verify Email
          </a>
        </div>
        <p>This link expires in 24 hours.</p>
        <p>If you didn't create an account, please ignore this email.</p>
      </div>
    `,
  });
};

const sendPasswordResetEmail = async (email, name, token) => {
  const transporter = createTransporter();
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;

  await transporter.sendMail({
    from: `"🍕 Pizza App" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Password Reset - Pizza App',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #e53e3e;">🍕 Pizza App</h1>
        <h2>Hi ${name},</h2>
        <p>We received a request to reset your password.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background: #e53e3e; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: bold;">
            Reset Password
          </a>
        </div>
        <p>This link expires in 1 hour. If you didn't request this, ignore this email.</p>
      </div>
    `,
  });
};

const sendLowStockAlert = async (items) => {
  const transporter = createTransporter();

  const itemRows = items.map(item => `
    <tr>
      <td style="padding: 8px; border: 1px solid #ddd;">${item.name}</td>
      <td style="padding: 8px; border: 1px solid #ddd;">${item.category}</td>
      <td style="padding: 8px; border: 1px solid #ddd; color: #e53e3e; font-weight: bold;">${item.stock}</td>
      <td style="padding: 8px; border: 1px solid #ddd;">${item.alertThreshold}</td>
    </tr>
  `).join('');

  await transporter.sendMail({
    from: `"🍕 Pizza App System" <${process.env.EMAIL_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: '⚠️ Low Stock Alert - Pizza App',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 700px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #e53e3e;">🍕 Pizza App — Low Stock Alert</h1>
        <p>The following inventory items are running low and need restocking:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <thead>
            <tr style="background: #e53e3e; color: white;">
              <th style="padding: 10px; text-align: left;">Item</th>
              <th style="padding: 10px; text-align: left;">Category</th>
              <th style="padding: 10px; text-align: left;">Current Stock</th>
              <th style="padding: 10px; text-align: left;">Alert Threshold</th>
            </tr>
          </thead>
          <tbody>${itemRows}</tbody>
        </table>
        <p>Please update stock levels in the admin dashboard.</p>
        <p style="color: #666; font-size: 12px;">Sent at ${new Date().toLocaleString()}</p>
      </div>
    `,
  });
};

module.exports = { sendVerificationEmail, sendPasswordResetEmail, sendLowStockAlert };
