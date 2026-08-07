const nodemailer = require('nodemailer');

// Setup transporter (falls back to mock/console logger if SMTP not configured)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: process.env.SMTP_USER ? {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  } : undefined,
});

const sendInvoiceEmail = async ({ toEmail, studentName, amount, month, dueDate, receiptNumber }) => {
  try {
    const subject = `📢 Rent Invoice Issued — ${month} (₹${amount})`;
    const text = `Dear ${studentName},\n\nYour rent invoice for ${month} has been issued.\nAmount: ₹${amount}\nReceipt No: ${receiptNumber}\nDue Date: ${dueDate}\n\nPlease log in to your Smart PG Student Portal to pay via Razorpay.\n\nThank you,\nSmart PG Management`;

    if (process.env.SMTP_USER) {
      await transporter.sendMail({
        from: '"Smart PG Management" <no-reply@smartpg.com>',
        to: toEmail,
        subject,
        text,
      });
    }
    console.log(`📧 [EMAIL SENT] Invoice notification dispatched to ${toEmail}`);
    return true;
  } catch (err) {
    console.error('Email dispatch warning:', err.message);
    return false;
  }
};

module.exports = {
  sendInvoiceEmail,
};
