import { accessRequestEmail, LOGO_CID, waitlistEmail, type AccessRequest } from "./templates";
import { LOGO_PNG_BASE64 } from "./logo";

// Stricter than the form's check: Resend refuses the whole email if reply_to is unusual.
const REPLY_TO_RE = /^[\w.+-]+@[a-z\d-]+(\.[a-z\d-]+)+$/i;

/**
 * Emails the team through Resend (https://resend.com/docs/api-reference/emails/send-email).
 * The entry is already in the Google Sheet by then, so problems are only logged and never thrown.
 */
async function notify(contact: string, message: { subject: string; html: string; text: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not set, so no notification email was sent");
    return;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "User-Agent": "redryv-site/1.0", // Resend refuses requests without one
      },
      body: JSON.stringify({
        from: process.env.NOTIFY_FROM || "ReDryv <noreply@redryv.ai>",
        to: (process.env.NOTIFY_EMAIL || "info@redryv.ai").split(",").map((address) => address.trim()).filter(Boolean),
        ...(REPLY_TO_RE.test(contact) ? { reply_to: contact } : {}),
        ...message,
        attachments: [{ filename: "redryv.png", content: LOGO_PNG_BASE64, content_id: LOGO_CID }],
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("Notification email failed", res.status, (await res.text()).slice(0, 300));
  } catch (error) {
    console.error("Notification email failed", error);
  }
}

export const notifyAccessRequest = (entry: AccessRequest) =>
  notify(entry.contact, accessRequestEmail(entry, process.env.GOOGLE_SHEET_URL));

export const notifyWaitlist = (email: string) =>
  notify(email, waitlistEmail(email, process.env.GOOGLE_SHEET_URL));
