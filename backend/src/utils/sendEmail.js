const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

export const sendEmail = async ({ to, subject, html, text }) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "Hafiz-BuildCrop";

  console.log(`\n📧 [EMAIL DISPATCH] To: ${to} | Subject: ${subject}`);

  if (!apiKey || !senderEmail) {
    console.warn("[EMAIL FALLBACK] BREVO_API_KEY or BREVO_SENDER_EMAIL missing in env.");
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

  console.log(`✅ Brevo OTP Email sent to ${to}!`);
  return data;
};

export default sendEmail;