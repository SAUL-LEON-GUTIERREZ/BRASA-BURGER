/**
 * Security utilities for BRASA BURGER storefront & admin demo.
 * Prevents XSS, unsafe URL protocols, invalid Peruvian inputs, and CSV formula injection.
 */

export function sanitizeText(input: string, maxLength = 240): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeSafeUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') || trimmed.startsWith('./')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function isValidPeruvianPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  // Standard Peruvian mobile: 9 digits starting with 9, or 51 + 9 digits
  return /^9\d{8}$/.test(digits) || /^519\d{8}$/.test(digits);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidCouponCode(code: string): boolean {
  return /^[A-Z0-9_-]{3,24}$/.test(code.trim().toUpperCase());
}

export function buildSafeWhatsAppHref(phone: string, message: string): string {
  const cleanDigits = phone.replace(/\D/g, '');
  const cleanMsg = sanitizeText(message, 300);
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(cleanMsg)}`;
}

/**
 * Neutralizes CSV formula injection (=, +, -, @, tab, CR) before exporting to Excel/Sheets.
 */
export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const needsFormulaNeutralization = /^[=+\-@\t\r]/.test(raw);
  const safe = needsFormulaNeutralization ? `'${raw}` : raw;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function downloadSafeCsv(filename: string, headers: string[], rows: (string | number | boolean)[][]): void {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  // UTF-8 BOM ensures Excel opens Spanish tildes and S/ symbols properly
  const csvContent = '\uFEFF' + [headerLine, ...bodyLines].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = filename.replace(/[^a-zA-Z0-9_.-]/g, '_');
  link.href = url;
  link.setAttribute('download', safeName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
