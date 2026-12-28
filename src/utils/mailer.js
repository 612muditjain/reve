const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
    if (transporter) return transporter;

    const required = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS'];
    const missing = required.filter((key) => !process.env[key]);
    if (missing.length > 0) {
        throw new Error(`[mailer] Missing required env var(s): ${missing.join(', ')}`);
    }

    transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT, 10),
        secure: process.env.SMTP_SECURE === 'true', // true for 465, false for 587
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
        pool: true,
        maxConnections: 3,
        maxMessages: 100,
    });

    transporter.verify().catch((err) => {
        console.error('[mailer] SMTP verify failed:', err.message);
    });

    return transporter;
}

const FROM = `"${process.env.MAIL_FROM_NAME || 'Yumantra'}" <${process.env.MAIL_FROM_EMAIL || process.env.SMTP_USER
    }>`;

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

/**
 * Send the password-reset OTP email.
 * @param {string} toEmail
 * @param {string} userName
 * @param {string} otp        6-digit OTP (plaintext, only used for this email)
 * @param {number} ttlMinutes how long the code is valid
 */
async function sendPasswordResetOtpEmail(toEmail, userName, otp, ttlMinutes = 10) {
    const safeName = escapeHtml(userName || 'Seeker');

    const html = `
  <div style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:#0b0b1a;color:#f5f5f7;padding:32px;border-radius:12px;max-width:560px;margin:auto;">
    <h2 style="color:#ffd479;margin:0 0 8px 0;">🌟 Yumantra Password Reset</h2>
    <p style="font-size:15px;line-height:1.6;">Hello ${safeName},</p>
    <p style="font-size:15px;line-height:1.6;">
      We received a request to reset your Yumantra password.
      Enter the code below in the app to continue:
    </p>
    <div style="margin:24px 0;padding:20px;background:#1a1a2e;border:1px solid #ffd479;border-radius:10px;text-align:center;">
      <div style="font-size:34px;letter-spacing:10px;font-weight:700;color:#ffd479;">${otp}</div>
      <div style="font-size:12px;color:#aaa;margin-top:8px;">This code expires in ${ttlMinutes} minutes.</div>
    </div>
    <p style="font-size:13px;line-height:1.6;color:#bbb;">
      If you did not request this, ignore this email — your password will remain unchanged.
      Never share this code with anyone, including Yumantra staff.
    </p>
    <hr style="border:none;border-top:1px solid #333;margin:24px 0;">
    <p style="font-size:11px;color:#666;">Sent by Yumantra · Vedic Astrology Platform</p>
  </div>`;

    const text = `Yumantra — Password Reset

Hello ${userName || 'Seeker'},

Your password reset code is: ${otp}

This code expires in ${ttlMinutes} minutes.

If you did not request this, ignore this email — your password will remain unchanged.`;

    return getTransporter().sendMail({
        from: FROM,
        to: toEmail,
        subject: 'Yumantra — Your Password Reset Code',
        text,
        html,
    });
}

async function sendAccountRestoreOtpEmail(toEmail, userName, otp, ttlMinutes = 10) {
    const safeName = escapeHtml(userName || 'Seeker');
    const html = `
  <div style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:#0b0b1a;color:#f5f5f7;padding:32px;border-radius:12px;max-width:560px;margin:auto;">
    <h2 style="color:#ffd479;margin:0 0 8px 0;">Yumantra Account Reactivation</h2>
    <p style="font-size:15px;line-height:1.6;">Hello ${safeName},</p>
    <p style="font-size:15px;line-height:1.6;">Use this code in the app to cancel your account deletion and reactivate your account:</p>
    <div style="margin:24px 0;padding:20px;background:#1a1a2e;border:1px solid #ffd479;border-radius:10px;text-align:center;">
      <div style="font-size:34px;letter-spacing:10px;font-weight:700;color:#ffd479;">${otp}</div>
      <div style="font-size:12px;color:#aaa;margin-top:8px;">This code expires in ${ttlMinutes} minutes.</div>
    </div>
    <p style="font-size:13px;line-height:1.6;color:#bbb;">If you did not try to sign in, ignore this email. Never share this code with anyone.</p>
  </div>`;

    const text = `Yumantra Account Reactivation\n\nHello ${userName || 'Seeker'},\n\nYour account reactivation code is: ${otp}\n\nThis code expires in ${ttlMinutes} minutes.\n\nIf you did not request this, ignore this email.`;

    return getTransporter().sendMail({
        from: FROM,
        to: toEmail,
        subject: 'Yumantra — Account Reactivation Code',
        text,
        html,
    });
}

module.exports = {
    sendPasswordResetOtpEmail,
    sendAccountRestoreOtpEmail,
    getTransporter,
};