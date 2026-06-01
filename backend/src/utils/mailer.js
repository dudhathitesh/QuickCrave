const nodemailer = require('nodemailer');

const hasConfig =
  process.env.SMTP_HOST &&
  process.env.SMTP_PORT &&
  process.env.SMTP_USER &&
  process.env.SMTP_PASS;

const hasGmailBasic =
  process.env.EMAIL_USER && process.env.EMAIL_APP_PASSWORD;

const transporter = hasConfig
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure:
        process.env.SMTP_SECURE === 'true' ||
        Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    })
  : hasGmailBasic
  ? nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
      }
    })
  : null;

const getFrom = () => {
  const name = process.env.SMTP_FROM_NAME || 'QuickCrave';
  const email =
    process.env.SMTP_FROM_EMAIL ||
    process.env.SMTP_USER ||
    process.env.EMAIL_USER ||
    'no-reply@quickcrave.local';
  return `"${name}" <${email}>`;
};

const formatOrderId = (id) =>
  id ? id.toString().slice(-8).toUpperCase() : '';

const buildAcceptedHtml = (order, agent) => {
  const oid = formatOrderId(order?._id);
  const code = order?.deliveryCode || '';
  const agentName = agent?.name || 'Delivery Partner';
  return `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
    <h2 style="color:#222;">Your Order Has Been Accepted</h2>
    <p>Your order #${oid} has been accepted by ${agentName}.</p>
    <p>Delivery Verification Code: <strong>${code}</strong></p>
    <p>Preparation has started. Please keep your phone available.</p>
    <hr/>
    <p style="font-size:12px;color:#666;">QuickCrave</p>
  </div>
  `;
};

const buildAcceptedText = (order, agent) => {
  const oid = formatOrderId(order?._id);
  const code = order?.deliveryCode || '';
  const agentName = agent?.name || 'Delivery Partner';
  return `Your order #${oid} has been accepted by ${agentName}.\nDelivery verification code: ${code}\nQuickCrave`;
};

async function sendOrderAcceptedEmail(order, agent) {
  if (!transporter) return;
  const to =
    (order?.user && order.user.email) ||
    (order?.shippingAddress && order.shippingAddress.email);
  if (!to) return;
  const subject = 'Order Accepted';
  const html = buildAcceptedHtml(order, agent);
  const text = buildAcceptedText(order, agent);
  await transporter.sendMail({
    from: getFrom(),
    to,
    subject,
    text,
    html
  });
}

async function sendOTPEmail(email, otp) {
  if (!transporter) return;
  const to = email;
  const subject = 'Password Reset OTP';
  const html = `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
    <h2 style="color:#222;">Password Reset OTP</h2>
    <p>You requested a password reset. Your OTP is:</p>
    <p style="font-size: 24px; font-weight: bold; color: #ff4d4d;">${otp}</p>
    <p>This OTP is valid for 10 minutes.</p>
    <p>If you didn't request this, please ignore this email.</p>
    <hr/>
    <p style="font-size:12px;color:#666;">QuickCrave</p>
  </div>
  `;
  const text = `Your password reset OTP is: ${otp}. This OTP is valid for 10 minutes. QuickCrave`;
  await transporter.sendMail({
    from: getFrom(),
    to,
    subject,
    text,
    html
  });
}

module.exports = {
  sendOrderAcceptedEmail,
  sendOTPEmail
};
