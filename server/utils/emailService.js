const nodemailer = require('nodemailer');

const sendConfirmationEmail = async (userEmail, userName, eventName, ticketDetails, qrCodeBase64) => {
  if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'mock_email') {
    console.log(`[MOCK EMAIL] Sending ticket to ${userEmail} for event ${eventName}.`);
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: `"Ticket Booking App" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: `Booking Confirmed: ${eventName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
          <h2 style="color: #4A90E2;">Booking Confirmed! 🎉</h2>
          <p>Hi ${userName},</p>
          <p>Your tickets for <strong>${eventName}</strong> are confirmed.</p>
          
          <div style="background: #f4f4f4; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3>Ticket Details</h3>
            <p><strong>Tickets:</strong> ${ticketDetails.num_tickets}</p>
            <p><strong>Amount Paid:</strong> ₹${ticketDetails.total_amount}</p>
          </div>

          <p>Please present the QR Code below to security at the venue entrance.</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <img src="${qrCodeBase64}" alt="Your Ticket QR Code" style="width: 200px; height: 200px; border-radius: 8px;" />
          </div>

          <p style="font-size: 0.9em; color: #888;">Thank you for using our platform!</p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${userEmail}: ${info.response}`);
  } catch (error) {
    console.error('Failed to send confirmation email:', error);
  }
};

const sendPasswordResetEmail = async (userEmail, userName, otp) => {
  if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'mock_email') {
    console.log(`[MOCK EMAIL] Password reset OTP for ${userEmail} is ${otp}`);
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: `"Ticket Booking App" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: `Password Reset Request`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
          <h2 style="color: #4A90E2;">Password Reset Request</h2>
          <p>Hi ${userName},</p>
          <p>We received a request to reset your password. Use the OTP below to complete the process:</p>
          
          <div style="background: #f4f4f4; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px;">
            ${otp}
          </div>

          <p>This OTP is valid for 5 minutes. If you didn't request a password reset, you can safely ignore this email.</p>
          
          <p style="font-size: 0.9em; color: #888;">Thank you for using our platform!</p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Password reset email sent to ${userEmail}: ${info.response}`);
  } catch (error) {
    console.error('Failed to send password reset email:', error);
  }
};

module.exports = { sendConfirmationEmail, sendPasswordResetEmail };
