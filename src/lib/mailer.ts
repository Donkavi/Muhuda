import "server-only";
import nodemailer from "nodemailer";
import type { Delivery } from "@/types";

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_FROM } = process.env;
/** Any mailbox that offers SMTP works: Google Workspace, Zoho, a web host, Resend, and so on. */
export const mailReady = () => !!(SMTP_HOST && MAIL_FROM);

/** Never throws. The caller records what really happened, so nobody believes a guest was told when they were not. */
export async function sendMail(mail: { to: string; subject: string; text: string; replyTo?: string | null }): Promise<Delivery> {
  if (!mailReady()) return "off";
  const port = Number(SMTP_PORT) || 587;
  const local = ["localhost", "127.0.0.1"].includes(SMTP_HOST!);
  try {
    const transport = nodemailer.createTransport({
      host: SMTP_HOST, port, secure: port === 465, requireTLS: port !== 465 && !local,
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined,
      connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000,
    });
    await transport.sendMail({ from: MAIL_FROM, to: mail.to, subject: mail.subject, text: mail.text, replyTo: mail.replyTo ?? undefined });
    return "sent";
  } catch (error) {
    console.error("Email could not be sent:", error instanceof Error ? error.message : "unknown error");
    return "failed";
  }
}
