import { NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s().-]{7,20}$/;

const clean = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

/**
 * Saves a "Request an audience" form entry to the "Audience Requests" tab of the
 * same Google Sheet, through the Apps Script web app (google-apps-script/Code.gs).
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const contact = clean(body?.contact, 254);
  if (!EMAIL_RE.test(contact) && !PHONE_RE.test(contact)) {
    return NextResponse.json({ error: "Enter a valid email or phone number" }, { status: 400 });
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
      form: "audience",
      contact,
      struggle: clean(body?.struggle, 2000),
      software: clean(body?.software, 500),
      ai: clean(body?.ai, 500),
      source: request.headers.get("referer") ?? "",
      userAgent: request.headers.get("user-agent") ?? "",
      secret: process.env.GOOGLE_SHEETS_SECRET ?? "",
    }),
    redirect: "follow",
  });

  const text = await res.text();
  if (!res.ok || text.trim() !== "ok") {
    console.error("Sheets webhook failed", res.status, text.slice(0, 200));
    return NextResponse.json({ error: "Could not save" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
