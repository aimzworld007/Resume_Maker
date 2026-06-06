import nodemailer from "nodemailer";

type MailOptions = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

type EmailTemplateOptions = {
  preheader: string;
  eyebrow: string;
  title: string;
  body: string;
  cta?: {
    label: string;
    href: string;
  };
  code?: string;
  footerNote?: string;
};

const brandName = "BuildCV.online";
const brandTagline = "Your CV Assistant";
const brandLinkLabel = "Build CV Online";
const brandColor = "#0f766e";

function getAppUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL ?? process.env.AUTH_URL ?? "https://buildcv.online").replace(/\/$/, "");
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

function renderEmailTemplate(options: EmailTemplateOptions) {
  const appUrl = getAppUrl();
  const safePreheader = escapeHtml(options.preheader);
  const safeTitle = escapeHtml(options.title);
  const safeEyebrow = escapeHtml(options.eyebrow);
  const safeBody = options.body;
  const safeCode = options.code ? escapeHtml(options.code) : "";
  const safeFooterNote = options.footerNote ? escapeHtml(options.footerNote) : "";
  const cta = options.cta
    ? `
      <tr>
        <td style="padding: 8px 0 24px;">
          <a href="${escapeHtml(options.cta.href)}" style="display: inline-block; border-radius: 8px; background: ${brandColor}; color: #ffffff; font-size: 15px; font-weight: 700; line-height: 1; padding: 15px 22px; text-decoration: none;">
            ${escapeHtml(options.cta.label)}
          </a>
        </td>
      </tr>
    `
    : "";
  const code = safeCode
    ? `
      <tr>
        <td style="padding: 4px 0 24px;">
          <div style="display: inline-block; border: 1px solid #99f6e4; border-radius: 10px; background: #f0fdfa; color: #0f172a; font-size: 30px; font-weight: 800; letter-spacing: 8px; padding: 18px 22px;">
            ${safeCode}
          </div>
        </td>
      </tr>
    `
    : "";

  return `
    <!doctype html>
    <html lang="en">
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${safeTitle}</title>
      </head>
      <body style="margin: 0; padding: 0; background: #f3f6f8; font-family: Arial, Helvetica, sans-serif; color: #0f172a;">
        <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; color: transparent;">
          ${safePreheader}
        </div>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background: #f3f6f8; margin: 0; padding: 32px 16px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px;">
                <tr>
                  <td style="padding: 0 0 16px;">
                    <a href="${escapeHtml(appUrl)}" style="color: #0f172a; text-decoration: none;">
                      <span style="display: block; color: ${brandColor}; font-size: 13px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase;">${brandTagline}</span>
                      <span style="display: block; margin-top: 5px; color: #0f172a; font-size: 24px; font-weight: 800;">${brandName}</span>
                    </a>
                  </td>
                </tr>
                <tr>
                  <td style="border: 1px solid #dbe4ea; border-radius: 14px; background: #ffffff; box-shadow: 0 14px 32px rgba(15, 23, 42, 0.07); padding: 34px 32px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="padding: 0 0 10px; color: ${brandColor}; font-size: 12px; font-weight: 800; letter-spacing: 0.16em; text-transform: uppercase;">
                          ${safeEyebrow}
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 16px; color: #0f172a; font-size: 28px; font-weight: 800; line-height: 1.22;">
                          ${safeTitle}
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 0 22px; color: #475569; font-size: 16px; line-height: 1.65;">
                          ${safeBody}
                        </td>
                      </tr>
                      ${code}
                      ${cta}
                      ${
                        safeFooterNote
                          ? `<tr><td style="border-top: 1px solid #e2e8f0; padding: 18px 0 0; color: #64748b; font-size: 13px; line-height: 1.55;">${safeFooterNote}</td></tr>`
                          : ""
                      }
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 18px 4px 0; color: #64748b; font-size: 12px; line-height: 1.6;">
                    <a href="${escapeHtml(appUrl)}" style="color: ${brandColor}; font-weight: 700; text-decoration: none;">${brandLinkLabel}</a>
                    <span style="color: #94a3b8;"> by ${brandName}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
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

export async function sendPasswordResetEmail(input: { email: string; otp: string }) {
  await sendMail({
    to: input.email,
    subject: `Your ${brandName} password reset code`,
    text: `Your ${brandName} password reset code is ${input.otp}.\n\nThis code expires in 10 minutes. If you did not request it, you can ignore this email.\n\n${brandLinkLabel}: ${getAppUrl()}`,
    html: renderEmailTemplate({
      preheader: `Use this code to reset your ${brandName} password.`,
      eyebrow: "Password reset",
      title: "Reset your password",
      body: `<p style="margin: 0;">We received a request to reset your ${brandName} password. Enter the verification code below to continue.</p>`,
      code: input.otp,
      footerNote: "This code expires in 10 minutes. If you did not request a password reset, you can safely ignore this email."
    })
  });
}

export async function sendWelcomeEmail(input: { email: string; name: string }) {
  const dashboardUrl = `${getAppUrl()}/dashboard`;

  await sendMail({
    to: input.email,
    subject: `Welcome to ${brandName}`,
    text: `Welcome to ${brandName}, ${input.name}! Your account is ready. Start building your resume: ${dashboardUrl}\n\n${brandLinkLabel}: ${getAppUrl()}`,
    html: renderEmailTemplate({
      preheader: `Your ${brandName} account is ready.`,
      eyebrow: "Welcome",
      title: `Welcome, ${input.name}!`,
      body: `<p style="margin: 0;">Your account is ready. Use ${brandName}, ${brandTagline.toLowerCase()}, to build a polished, ATS-friendly CV online in minutes.</p>`,
      cta: {
        label: "Open your dashboard",
        href: dashboardUrl
      },
      footerNote: `Need a fresh resume? Visit ${brandLinkLabel} any time to create, preview, and download your CV.`
    })
  });
}

export async function sendAccountActivationEmail(input: { email: string; name: string; token: string }) {
  const verificationUrl = new URL("/api/auth/verify-email", getAppUrl());
  verificationUrl.searchParams.set("token", input.token);

  await sendMail({
    to: input.email,
    subject: `Activate your ${brandName} account`,
    text: `Hi ${input.name}, activate your ${brandName} account: ${verificationUrl.toString()}\n\nThis link expires in 24 hours. If you did not create this account, you can ignore this email.\n\n${brandLinkLabel}: ${getAppUrl()}`,
    html: renderEmailTemplate({
      preheader: `Activate your ${brandName} account.`,
      eyebrow: "Account activation",
      title: "Activate your account",
      body: `<p style="margin: 0;">Hi ${escapeHtml(input.name)}, confirm this email address to activate your ${brandName} account.</p>`,
      cta: {
        label: "Activate account",
        href: verificationUrl.toString()
      },
      footerNote: "This link expires in 24 hours. If you did not create this account, you can safely ignore this email."
    })
  });
}

export async function sendEmailChangeVerification(input: { email: string; token: string }) {
  const verificationUrl = new URL("/api/account/email/verify", getAppUrl());
  verificationUrl.searchParams.set("token", input.token);

  await sendMail({
    to: input.email,
    subject: `Verify your new ${brandName} email`,
    text: `Verify this email address for your ${brandName} account: ${verificationUrl.toString()}\n\nThis link expires in 30 minutes. If you did not request this change, you can ignore this email.\n\n${brandLinkLabel}: ${getAppUrl()}`,
    html: renderEmailTemplate({
      preheader: `Confirm this email address for your ${brandName} account.`,
      eyebrow: "Email verification",
      title: "Verify your email address",
      body: `<p style="margin: 0;">Confirm this email address so we can keep your ${brandName} account secure and up to date.</p>`,
      cta: {
        label: "Verify new email address",
        href: verificationUrl.toString()
      },
      footerNote: "This link expires in 30 minutes. If you did not request this change, you can safely ignore this email."
    })
  });
}
