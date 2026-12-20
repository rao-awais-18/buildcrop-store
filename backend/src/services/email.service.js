import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM_EMAIL = process.env.RESEND_FROM || "Hafiz-BuildCrop <onboarding@resend.dev>";

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!resend) {
    console.warn(`[EMAIL FALLBACK] RESEND_API_KEY not set. To: ${to} | Subject: ${subject}`);
    if (text) console.log(text);
    return { skipped: true };
  }

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: Array.isArray(to) ? to : [to],
    subject,
    html: html || `<p>${text || ""}</p>`,
    ...(text ? { text } : {}),
  });

  if (error) {
    throw new Error(error.message || "Failed to send email via Resend");
  }

  return data;
};

export const sendOtpEmail = async (toEmail, otpCode, purpose = "Verification") => {
  const subject = `Hafiz-BuildCrop — Your ${purpose} Code`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
      <h2 style="color: #15803d; margin-top: 0;">Hafiz-BuildCrop</h2>
      <p style="color: #334155;">Use the following 6-digit code to complete your <strong>${purpose}</strong>:</p>
      <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; text-align: center; padding: 14px; background: #f1f5f9; border-radius: 8px; color: #0f172a; margin: 16px 0;">
        ${otpCode}
      </div>
      <p style="color: #64748b; font-size: 13px;">This code will expire shortly. If you did not request this, please ignore this email.</p>
    </div>
  `;
  const text = `Your Hafiz-BuildCrop ${purpose} code is: ${otpCode}`;

  return sendEmail({ to: toEmail, subject, html, text });
};

export default sendEmail;