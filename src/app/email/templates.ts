/*
 * The notification emails to the team (access request, waitlist), in the look of the landing page: white page with the yellow
 * glow at the bottom, the logo, tight bold headings and the form's cream answer boxes.
 * Built with tables and inline styles because mail apps ignore most other CSS.
 */
export type AccessRequest = {
  name: string;
  contact: string;
  role: string;
  company: string;
  struggle: string;
  software: string;
  ai: string;
};

/** The logo is attached to the email under this id, so it shows without loading remote images. */
export const LOGO_CID = "redryv-logo";

const FONT = "'ABC Areal Superfamily Variable',Arial,Helvetica,sans-serif";
const NO_ANSWER = "Not answered";

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

const oneLine = (value: string) => value.replace(/\s+/g, " ").trim();

type Content = {
  subject: string;
  preview: string;
  /** Grey first line, dark second line, and the yellow word that ends it. */
  headline: [grey: string, dark: string, yellow: string];
  /** Small heading at the top right. */
  corner: string;
  intro: string;
  answers: [label: string, value: string][];
  /** Email address or phone number the button replies to. */
  contact: string;
  consent: string;
};

function answerRow([label, value]: [string, string]) {
  const text = value ? escapeHtml(value).replace(/\r?\n/g, "<br>") : NO_ANSWER;
  return `
          <tr><td style="padding:0 0 8px;font-family:${FONT};font-size:15px;line-height:20px;font-weight:bold;letter-spacing:-.4px;color:#404c4b;">${escapeHtml(label)}</td></tr>
          <tr><td style="padding:0 0 20px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;table-layout:fixed;"><tr>
              <td bgcolor="#f8f6ef" style="padding:12px 14px;background-color:#f8f6ef;border:1px solid #8a9493;border-radius:8px;font-family:${FONT};font-size:16px;line-height:22px;letter-spacing:-.3px;color:${value ? "#303938" : "#5f6a69"};word-wrap:break-word;overflow-wrap:break-word;">${text}</td>
            </tr></table>
          </td></tr>`;
}

function button(href: string, label: string) {
  return `
          <tr><td style="padding:8px 0 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr>
              <td align="center" bgcolor="#383e3d" style="background-color:#383e3d;border-radius:8px;">
                <a href="${escapeHtml(href)}" style="display:block;padding:15px 12px;font-family:${FONT};font-size:16px;line-height:22px;font-weight:bold;letter-spacing:-.4px;color:#f8f6ef;text-decoration:none;">${escapeHtml(label)}</a>
              </td>
            </tr></table>
          </td></tr>`;
}

function render(content: Content, sheetUrl?: string) {
  const { subject, contact } = content;
  const isEmail = contact.includes("@");
  const contactHref = isEmail
    ? `mailto:${encodeURIComponent(contact).replace(/%40/g, "@")}`
    : `tel:${contact.replace(/[^\d+]/g, "")}`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<meta name="format-detection" content="telephone=no,date=no,address=no,email=no,url=no">
<title>${escapeHtml(subject)}</title>
<style>
  :root { color-scheme: light only; }
  @media (max-width: 480px) {
    .pad { padding-left: 24px !important; padding-right: 24px !important; }
    .headline { font-size: 34px !important; line-height: 33px !important; letter-spacing: -1.8px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background-color:#ffffff;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(oneLine(content.preview))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background-color:#ffffff;background-image:linear-gradient(to top,#fbd061 0%,#fde7ae 160px,#ffffff 420px);">
  <tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
      <tr><td class="pad" style="padding:32px 42px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td><img src="cid:${LOGO_CID}" width="61" height="65" alt="ReDryv" style="display:block;border:0;font-family:${FONT};font-size:20px;font-weight:bold;color:#303938;"></td>
          <td align="right" valign="top" style="padding-top:10px;font-family:${FONT};font-size:18px;line-height:22px;font-weight:bold;letter-spacing:-.9px;color:#404c4b;">${escapeHtml(content.corner)}</td>
        </tr></table>
      </td></tr>
      <tr><td class="pad" style="padding:40px 42px 0;">
        <h1 class="headline" style="margin:0;font-family:${FONT};font-size:44px;line-height:42px;font-weight:500;letter-spacing:-2.4px;color:#303938;"><span style="color:#727e7e;">${escapeHtml(content.headline[0])}</span><br>${escapeHtml(content.headline[1])} <em style="color:#fbd061;">${escapeHtml(content.headline[2])}</em>.</h1>
        <p style="margin:18px 0 32px;font-family:${FONT};font-size:18px;line-height:24px;font-weight:500;letter-spacing:-.7px;color:#5f6a69;">${escapeHtml(content.intro)}</p>
      </td></tr>
      <tr><td class="pad" style="padding:0 42px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${content.answers.map(answerRow).join("")}${button(contactHref, isEmail ? "Reply by email" : `Call ${contact}`)}${
          sheetUrl
            ? `
          <tr><td align="center" style="padding:18px 0 0;font-family:${FONT};font-size:15px;line-height:20px;font-weight:bold;letter-spacing:-.4px;"><a href="${escapeHtml(sheetUrl)}" style="color:#303938;text-decoration:underline;">See all responses in Google Sheets</a></td></tr>`
            : ""
        }
        </table>
      </td></tr>
      <tr><td class="pad" style="padding:56px 42px 36px;font-family:${FONT};font-size:14px;line-height:20px;font-weight:500;letter-spacing:-.4px;color:#404c4b;">
        ${escapeHtml(content.consent)}<br>ReDryv LLC is located and operated out of Houston, TX.
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;

  const text = [
    content.intro,
    "",
    ...content.answers.map(([label, value]) => `${label}: ${value || NO_ANSWER}`),
    "",
    content.consent,
    ...(sheetUrl ? ["", `All responses: ${sheetUrl}`] : []),
  ].join("\n");

  return { subject, html, text };
}

export function accessRequestEmail(entry: AccessRequest, sheetUrl?: string) {
  const name = oneLine(entry.name);
  return render(
    {
      subject: `New ReDryv access request: ${name}`,
      preview: [entry.role, entry.company, entry.contact].filter(Boolean).join(" · "),
      headline: ["Someone new", "requests an", "audience"],
      corner: "Request access",
      intro: `${name} just filled in the form on the ReDryv site.`,
      answers: [
        ["Name", entry.name],
        ["Email or phone number", entry.contact],
        ["I am a...", entry.role],
        ["Brokerage or company", entry.company],
        ["Biggest struggle right now", entry.struggle],
        ["Software used today", entry.software],
        ["Uses AI in work", entry.ai],
      ],
      contact: entry.contact,
      consent: "They agreed that ReDryv LLC may contact them about ReDryv.",
    },
    sheetUrl,
  );
}

export function waitlistEmail(email: string, sheetUrl?: string) {
  return render(
    {
      subject: `New ReDryv waitlist signup: ${email}`,
      preview: `${email} joined the waitlist.`,
      headline: ["Someone new", "steps into the", "light"],
      corner: "Waitlist",
      intro: "A new email was entered on the ReDryv landing page.",
      answers: [["Email", email]],
      contact: email,
      consent: "By entering their email, they agreed that ReDryv LLC may contact them about ReDryv.",
    },
    sheetUrl,
  );
}
