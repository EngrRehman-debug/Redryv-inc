const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s().-]+$/;

/** True for an email address or a phone number with 10 to 15 digits. Used by the form and the API. */
export function isValidContact(value: string) {
  const contact = value.trim();
  if (EMAIL_RE.test(contact)) return true;
  const digits = contact.replace(/\D/g, "").length;
  return PHONE_RE.test(contact) && digits >= 10 && digits <= 15;
}
