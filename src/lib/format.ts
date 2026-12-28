const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function toEnglishDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
}

export function normalizeDigits(input: string): string {
  return toEnglishDigits(input).replace(/[^\d]/g, '');
}

export function formatNumber(value: number): string {
  return value.toLocaleString('fa-IR');
}

export function formatPrice(price: number | null): string {
  if (price === null || Number.isNaN(price)) {
    return 'توافقی';
  }
  return `${price.toLocaleString('fa-IR')} تومان`;
}

export function formatPriceInput(raw: string): string {
  const digits = normalizeDigits(raw);
  if (!digits) return '';
  const num = Number(digits);
  if (Number.isNaN(num)) return '';
  return num.toLocaleString('fa-IR');
}

export function parsePriceInput(raw: string): number | null {
  const digits = normalizeDigits(raw);
  if (!digits) return null;
  const num = Number(digits);
  return Number.isNaN(num) ? null : num;
}

export function normalizeIranMobile(phone: string): string {
  return normalizeDigits(phone);
}

export function isValidIranMobile(phone: string): boolean {
  const normalized = normalizeIranMobile(phone);
  return /^09\d{9}$/.test(normalized);
}

export function formatPhoneDisplay(phone: string): string {
  const clean = normalizeIranMobile(phone);
  if (clean.length === 11) {
    return toPersianDigits(`${clean.slice(0, 4)} ${clean.slice(4, 7)} ${clean.slice(7)}`);
  }
  return toPersianDigits(phone);
}

export function formatRelativeTime(isoDate: string): string {
  const created = new Date(isoDate).getTime();
  if (Number.isNaN(created)) return 'به‌تازگی';

  const diffMs = Math.max(0, Date.now() - created);
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 2) return 'لحظاتی پیش';
  if (diffMin < 60) return `${toPersianDigits(diffMin)} دقیقه پیش`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${toPersianDigits(diffHours)} ساعت پیش`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'دیروز';
  if (diffDays < 7) return `${toPersianDigits(diffDays)} روز پیش`;

  const diffWeeks = Math.floor(diffDays / 7);
  if (diffWeeks < 5) return `${toPersianDigits(diffWeeks)} هفته پیش`;

  const diffMonths = Math.floor(diffDays / 30);
  return `${toPersianDigits(Math.max(1, diffMonths))} ماه پیش`;
}

export function getInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return 'د';
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 1);
  return `${parts[0].slice(0, 1)}${parts[1].slice(0, 1)}`;
}
