const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

export const sendEmail = async ({ to, subject, html, text }) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "Hafiz-BuildCrop";

  if (!apiKey || !senderEmail) {
    console.warn(`[EMAIL FALLBACK] BREVO_API_KEY or BREVO_SENDER_EMAIL missing. To: ${to} | Subject: ${subject}`);
    if (text) console.log(text);
    return { skipped: true };
  }

  const recipients = (Array.isArray(to) ? to : [to]).map((email) => ({ email }));

  const response = await fetch(BREVO_API_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: recipients,
      subject,
      htmlContent: html || `<p>${text || ""}</p>`,
      ...(text ? { textContent: text } : {}),
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Brevo API error (${response.status})`);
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