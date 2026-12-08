import type { Patient, VisitTypeId } from '../types';

export interface AgeParts {
  day: string;
  month: string;
  year: string;
}

export interface VisitTypeOption {
  id: VisitTypeId;
  label: string;
}

export const VISIT_TYPE_OPTIONS: VisitTypeOption[] = [
  { id: 'exam', label: 'كشف' },
  { id: 'followup', label: 'إعادة' },
  { id: 'first_visit', label: 'أول مرة' },
  { id: 'echo', label: 'إيكو' },
  { id: 'consultation', label: 'استشارة' },
];

const VISIT_TYPE_LABELS: Record<VisitTypeId, string> = {
  exam: 'كشف',
  followup: 'إعادة',
  first_visit: 'أول مرة',
  echo: 'إيكو',
  consultation: 'استشارة',
};

const VALID_VISIT_TYPE_IDS = new Set<string>(Object.keys(VISIT_TYPE_LABELS));

/**
 * Converts Arabic-Indic / Eastern Arabic digits to English digits.
 */
export function toEnglishDigits(value: string): string {
  if (!value) return '';
  return String(value)
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
}

/**
 * Keeps only digits and removes leading zeroes, suitable for age fields.
 */
export function sanitizeNumericInput(value: unknown): string {
  const digits = toEnglishDigits(String(value ?? '')).replace(/\D/g, '');
  if (!digits) return '';
  return digits.replace(/^0+(?=\d)/, '').slice(0, 3);
}

function normalizeLookup(value: string): string {
  return toEnglishDigits(value)
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/\s+/g, ' ');
}

const VISIT_TYPE_ALIASES: Record<string, VisitTypeId> = {
  exam: 'exam',
  كشف: 'exam',
  followup: 'followup',
  'follow-up': 'followup',
  follow_up: 'followup',
  اعاده: 'followup',
  اعادة: 'followup',
  first_visit: 'first_visit',
  firstvisit: 'first_visit',
  'first visit': 'first_visit',
  'اول مره': 'first_visit',
  'اول مرة': 'first_visit',
  echo: 'echo',
  ايكو: 'echo',
  consultation: 'consultation',
  استشاره: 'consultation',
  استشارة: 'consultation',
};

/**
 * Normalizes values read from Firebase into a unique list of valid visit type IDs.
 * Accepts both internal IDs and Arabic labels for backward/forward compatibility.
 */
export function normalizeVisitTypes(value: unknown): VisitTypeId[] {
  const rawValues = Array.isArray(value)
    ? value
    : typeof value === 'string' && value.trim()
    ? [value]
    : [];

  const result: VisitTypeId[] = [];

  for (const item of rawValues) {
    if (item === null || item === undefined) continue;
    const raw = String(item).trim();
    if (!raw) continue;

    let id: VisitTypeId | undefined;
    if (VALID_VISIT_TYPE_IDS.has(raw)) {
      id = raw as VisitTypeId;
    } else {
      id = VISIT_TYPE_ALIASES[normalizeLookup(raw)];
    }

    if (id && !result.includes(id)) {
      result.push(id);
    }
  }

  return result;
}

export function getVisitTypeLabels(value: unknown): string[] {
  return normalizeVisitTypes(value).map((id) => VISIT_TYPE_LABELS[id]);
}

export function formatVisitTypes(value: unknown, separator = '، '): string {
  return getVisitTypeLabels(value).join(separator);
}

function formatAgeUnit(
  rawValue: string,
  unit: 'year' | 'month' | 'day'
): string {
  const clean = sanitizeNumericInput(rawValue);
  if (!clean) return '';
  const n = Number(clean);
  if (!Number.isFinite(n) || n <= 0) return '';

  if (unit === 'year') {
    if (n === 2) return 'سنتان';
    if (n >= 3 && n <= 10) return `${n} سنوات`;
    return `${n} سنة`;
  }

  if (unit === 'month') {
    if (n === 2) return 'شهران';
    if (n >= 3 && n <= 10) return `${n} شهور`;
    return `${n} شهر`;
  }

  if (n === 2) return 'يومان';
  if (n >= 3 && n <= 10) return `${n} أيام`;
  return `${n} يوم`;
}

/**
 * Builds a readable Arabic age string from day/month/year parts.
 * Example: year=2, month=3, day=5 -> "سنتان و 3 شهور و 5 أيام"
 */
export function formatAgeParts(
  day?: string,
  month?: string,
  year?: string
): string {
  const parts: string[] = [];
  const yearText = formatAgeUnit(year || '', 'year');
  const monthText = formatAgeUnit(month || '', 'month');
  const dayText = formatAgeUnit(day || '', 'day');

  if (yearText) parts.push(yearText);
  if (monthText) parts.push(monthText);
  if (dayText) parts.push(dayText);

  return parts.join(' و ');
}

/**
 * Extracts age parts from an old free-text age value such as
 * "34 سنة" or "سنة و 3 شهور و 5 أيام" or just "34".
 */
export function parseAgeText(age: string): AgeParts {
  const text = toEnglishDigits(age || '').trim().toLowerCase();
  const empty: AgeParts = { day: '', month: '', year: '' };
  if (!text) return empty;

  const matchPart = (regex: RegExp): string => {
    const match = text.match(regex);
    if (!match || !match[1]) return '';
    const n = Number(match[1]);
    return Number.isFinite(n) && n > 0 ? String(n) : '';
  };

  const year = matchPart(
    /(\d+)\s*(?:سن(?:ه|ة|وات)?|عام|اعوام|أعوام|years?|yrs?|y)/
  );
  const month = matchPart(
    /(\d+)\s*(?:شهر|شهور|اشهر|أشهر|months?|mos?|m)/
  );
  const day = matchPart(/(\d+)\s*(?:يوم|ايام|أيام|days?|d)/);

  if (year || month || day) {
    return { day, month, year };
  }

  // Dual forms without an explicit number, e.g. "سنتان" / "شهران" / "يومان".
  const dualYear = /سنتان/.test(text) ? '2' : '';
  const dualMonth = /شهران/.test(text) ? '2' : '';
  const dualDay = /يومان/.test(text) ? '2' : '';
  if (dualYear || dualMonth || dualDay) {
    return { day: dualDay, month: dualMonth, year: dualYear };
  }

  // Legacy records often contain just a number, which means years.
  if (/^\d+$/.test(text)) {
    return { day: '', month: '', year: String(Number(text)) };
  }

  return empty;
}

export function getPatientAgeParts(
  patient: Partial<Pick<Patient, 'age' | 'ageDay' | 'ageMonth' | 'ageYear'>>
): AgeParts {
  const explicit: AgeParts = {
    day: sanitizeNumericInput(patient.ageDay),
    month: sanitizeNumericInput(patient.ageMonth),
    year: sanitizeNumericInput(patient.ageYear),
  };

  if (explicit.day || explicit.month || explicit.year) {
    return explicit;
  }

  return parseAgeText(patient.age || '');
}

export function formatPatientAge(
  patient: Partial<Pick<Patient, 'age' | 'ageDay' | 'ageMonth' | 'ageYear'>>
): string {
  const parts = getPatientAgeParts(patient);
  return formatAgeParts(parts.day, parts.month, parts.year) || (patient.age || '').trim();
}