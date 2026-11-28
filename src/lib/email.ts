import nodemailer, { type Transporter } from "nodemailer";

/**
 * Email helper for MIHNA notifications.
 *
 * Configuration via environment variables:
 *  - SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM
 *
 * If SMTP is not configured, the email is logged to the server console
 * (so notifications are never "silently faked" — they are visibly queued).
 */

let transporter: Transporter | null = null;
/**
 * Safely escapes untrusted text before inserting it into HTML emails.
 */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}
function getTransporter() {
  if (transporter) return transporter;
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  return transporter;
}

export function isEmailConfigured() {
  return getTransporter() !== null;
}

export async function sendEmail(
  to: string,
  subject: string,
  html: string
): Promise<{ delivered: boolean; note?: string }> {
  if (!to) {
    return { delivered: false, note: "no-recipient" };
  }
  const t = getTransporter();
  const from = process.env.SMTP_FROM ?? "MIHNA <no-reply@mihna.app>";
  if (!t) {
    // Not configured — log visibly so notifications are never faked
    console.log(
      `[EMAIL (not configured, would send)]\nTo: ${to}\nSubject: ${subject}\n${html}\n---`
    );
    return { delivered: false, note: "smtp-not-configured" };
  }
  try {
    await t.sendMail({ from, to, subject, html, text: html.replace(/<[^>]+>/g, "") });
    return { delivered: true };
  } catch (e) {
    console.error("[EMAIL] send failed:", e);
    return { delivered: false, note: "send-failed" };
  }
}
