import nodemailer from "nodemailer";

type MailOptions = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

function getAppUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL ?? process.env.AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth: { user, pass }
  });
}

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      })[character] ?? character
  );
}

async function sendMail(options: MailOptions) {
  const transporter = getTransporter();
  const from = process.env.EMAIL_FROM;

  if (!transporter || !from) {
    console.warn("Email skipped: SMTP_HOST, SMTP_USER, SMTP_PASSWORD, and EMAIL_FROM are required.");
    return;
  }

  await transporter.sendMail({
    from,
    replyTo: process.env.EMAIL_REPLY_TO || undefined,
    ...options
  });
}

export async function sendPasswordResetEmail(input: { email: string; token: string }) {
  const resetUrl = new URL("/reset-password", getAppUrl());
  resetUrl.searchParams.set("email", input.email);
  resetUrl.searchParams.set("token", input.token);

  await sendMail({
    to: input.email,
    subject: "Reset your BuildCV password",
    text: `Reset your BuildCV password using this link: ${resetUrl.toString()}\n\nThis link expires in 30 minutes. If you did not request it, you can ignore this email.`,
    html: `
      <p>We received a request to reset your BuildCV password.</p>
      <p><a href="${escapeHtml(resetUrl.toString())}">Reset your password</a></p>
      <p>This link expires in 30 minutes. If you did not request it, you can ignore this email.</p>
    `
  });
}

export async function sendWelcomeEmail(input: { email: string; name: string }) {
  const dashboardUrl = `${getAppUrl()}/dashboard`;
  const name = escapeHtml(input.name);

  await sendMail({
    to: input.email,
    subject: "Welcome to BuildCV",
    text: `Welcome to BuildCV, ${input.name}! Your account is ready. Start building your resume: ${dashboardUrl}`,
    html: `
      <p>Welcome to BuildCV, ${name}!</p>
      <p>Your account is ready. You can start building a polished resume in minutes.</p>
      <p><a href="${escapeHtml(dashboardUrl)}">Open your dashboard</a></p>
    `
  });
}

export async function sendEmailChangeVerification(input: { email: string; token: string }) {
  const verificationUrl = new URL("/api/account/email/verify", getAppUrl());
  verificationUrl.searchParams.set("token", input.token);

  await sendMail({
    to: input.email,
    subject: "Verify your new BuildCV email",
    text: `Verify this email address for your BuildCV account: ${verificationUrl.toString()}\n\nThis link expires in 30 minutes. If you did not request this change, you can ignore this email.`,
    html: `
      <p>Verify this email address for your BuildCV account.</p>
      <p><a href="${escapeHtml(verificationUrl.toString())}">Verify new email address</a></p>
      <p>This link expires in 30 minutes. If you did not request this change, you can ignore this email.</p>
    `
  });
}
