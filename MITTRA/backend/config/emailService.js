const nodemailer = require("nodemailer");

const createTransporter = () => {
  // Only create transporter if SMTP credentials are configured
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: (parseInt(process.env.SMTP_PORT) || 587) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendPasswordResetEmail = async (email, resetUrl) => {
  const transporter = createTransporter();

  if (!transporter) {
    console.log("======================================");
    console.log("SMTP not configured. Reset link:");
    console.log(resetUrl);
    console.log("======================================");
    return { success: true, simulated: true };
  }

  try {
    await transporter.sendMail({
      from: `"MITTRA" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "MITTRA - Password Reset Request",
      html: `
        <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #0f172a; margin: 0;">⚡ MITTRA</h1>
            <p style="color: #64748b; margin-top: 8px;">Password Reset Request</p>
          </div>
          <div style="background: #f8fafc; border-radius: 12px; padding: 32px; border: 1px solid #e2e8f0;">
            <p style="color: #334155; font-size: 16px; line-height: 1.6;">
              You requested a password reset for your MITTRA account. Click the button below to set a new password:
            </p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; padding: 14px 40px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 16px; display: inline-block;">
                Reset Password
              </a>
            </div>
            <p style="color: #94a3b8; font-size: 14px;">
              This link expires in <strong>1 hour</strong>. If you didn't request this, please ignore this email.
            </p>
          </div>
          <p style="text-align: center; color: #cbd5e1; font-size: 12px; margin-top: 30px;">
            © MITTRA — Skilled Workers, One Click Away
          </p>
        </div>
      `,
    });

    return { success: true };
  } catch (error) {
    console.error("Email send error:", error);
    return { success: false, error: error.message };
  }
};

module.exports = { sendPasswordResetEmail };
