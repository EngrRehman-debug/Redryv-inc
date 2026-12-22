import { NextResponse } from "next/server";
import { notifyWaitlist } from "../../email/notify";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Saves a waitlist email to Google Sheets through an Apps Script web app,
 * then emails it to the team through Resend.
 * Set GOOGLE_SHEETS_WEBHOOK_URL (see google-apps-script/Code.gs and README.md).
 */
export async function POST(request: Request) {
  let email = "";
  try {
    const body = await request.json();
    email = String(body?.email ?? "").trim().toLowerCase();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const webhook = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!webhook) {
    console.error("GOOGLE_SHEETS_WEBHOOK_URL is not set");
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }

  const res = await fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      email,
      source: request.headers.get("referer") ?? "",
      userAgent: request.headers.get("user-agent") ?? "",
      secret: process.env.GOOGLE_SHEETS_SECRET ?? "",
    }),
    redirect: "follow",
  });

  // Apps Script answers 200 even when it refuses an entry, so check the reply text too.
  const text = await res.text();
  if (!res.ok || text.trim() !== "ok") {
    console.error("Sheets webhook failed", res.status, text.slice(0, 200));
    return NextResponse.json({ error: "Could not save" }, { status: 502 });
  }

  await notifyWaitlist(email);
  return NextResponse.json({ ok: true });
}
