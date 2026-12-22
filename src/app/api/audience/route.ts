import { NextResponse } from "next/server";
import { isValidContact } from "../../contact";
import { notifyAccessRequest } from "../../email/notify";

const ROLES = ["Broker", "Agent", "Investor", "Other"];
const AI_USE = ["Daily", "Sometimes", "Not yet"];

const clean = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

/**
 * Saves a "Request an audience" form entry to the "Request Access" tab of the
 * same Google Sheet, through the Apps Script web app (google-apps-script/Code.gs),
 * then emails it to the team through Resend.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Hidden spam-trap field: answer as if it worked, but save nothing.
  if (clean(body?.hp_note, 100)) return NextResponse.json({ ok: true });

  const name = clean(body?.name, 200);
  const contact = clean(body?.contact, 254);
  const role = clean(body?.role, 20);
  const ai = clean(body?.ai, 20);
  if (!name) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  }
  if (!isValidContact(contact)) {
    return NextResponse.json({ error: "Please enter a valid email or phone number." }, { status: 400 });
  }
  if (!ROLES.includes(role) || (ai && !AI_USE.includes(ai))) {
    return NextResponse.json({ error: "Please choose an option." }, { status: 400 });
  }
  if (body?.consent !== "yes") {
    return NextResponse.json({ error: "Please tick the box to continue." }, { status: 400 });
  }

  const entry = {
    name,
    contact,
    role,
    company: clean(body?.company, 200),
    struggle: clean(body?.struggle, 2000),
    software: clean(body?.software, 500),
    ai,
  };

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
      ...entry,
      consent: "yes",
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

  await notifyAccessRequest(entry);
  return NextResponse.json({ ok: true });
}
