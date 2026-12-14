import nodemailer from "nodemailer";

export const sendEmail = async ({ to, subject, html }) => {
  const plainText = html.replace(/<[^>]*>?/gm, " ").replace(/\s+/g, " ").trim();
  console.log(`\n📧 [EMAIL DISPATCH] To: ${to} | Subject: ${subject}`);
  console.log(`🔑 ${plainText}\n`);

  if (!process.env.SMTP_EMAIL || !process.env.SMTP_APP_PASSWORD) {
    return;
  }

  const cleanPass = process.env.SMTP_APP_PASSWORD.replace(/[^a-zA-Z0-9]/g, "");

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.SMTP_EMAIL.trim(),
      pass: cleanPass,
    },
  });

  await transporter.sendMail({
    from: `"BuildCrop Store" <${process.env.SMTP_EMAIL.trim()}>`,
    to,
    subject,
    html,
  });

  console.log(`✅ Real OTP Email successfully sent to ${to}!`);
};
