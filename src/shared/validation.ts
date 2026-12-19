/**
 * Isomorphic validation and sanitization helpers shared between client and server
 * so field constraints and date/phone/email checks always stay in sync.
 */

export const INQUIRY_LIMITS = {
  nameMin: 2,
  nameMax: 120,
  emailMax: 180,
  phoneMax: 40,
  phoneDigitsMin: 7,
  phoneDigitsMax: 15,
  messageMin: 10,
  messageMax: 2500,
  turnstileTokenMax: 2048,
  dateYearMin: 2024,
  dateYearMax: 2035,
} as const;

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_PATTERN = /^[+\d\s().-]+$/;

export function stripControlChars(input: string, allowNewlines = false): string {
  if (allowNewlines) {
    return input.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '');
  }
  return input.replace(/[\x00-\x1f\x7f]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) {
    return false;
  }

  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (
    year < INQUIRY_LIMITS.dateYearMin ||
    year > INQUIRY_LIMITS.dateYearMax ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return false;
  }

  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export function isValidEmail(email: string): boolean {
  return (
    email.length > 0 &&
    email.length <= INQUIRY_LIMITS.emailMax &&
    !/[\x00-\x1f\x7f\s]/.test(email) &&
    EMAIL_PATTERN.test(email)
  );
}

export function isValidOptionalPhone(phone: string): boolean {
  if (!phone) {
    return true;
  }
  if (phone.length > INQUIRY_LIMITS.phoneMax || !PHONE_ALLOWED_PATTERN.test(phone)) {
    return false;
  }
  const digitCount = phone.replace(/\D/g, '').length;
  return (
    digitCount >= INQUIRY_LIMITS.phoneDigitsMin &&
    digitCount <= INQUIRY_LIMITS.phoneDigitsMax
  );
}

export function clampGuestCount(value: string | number, maxAllowed: number): string {
  const parsed = Number(value);
  const safeBase = Number.isFinite(parsed) ? Math.floor(parsed) : 2;
  const clamped = Math.min(Math.max(safeBase, 1), maxAllowed);
  return String(clamped);
}
