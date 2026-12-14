// ============================================================================
// WARCOFFE 13 - AI ANALYSIS PERIOD RESOLVER
// ============================================================================
// Fungsi murni untuk menentukan periode analisis AI dari pertanyaan pengguna.
// Tidak memakai React/Next dan tidak membaca waktu lokal perangkat: bulan
// berjalan selalu dihitung dengan zona waktu Asia/Jakarta.
// ============================================================================

export type AIPeriodMode = "single" | "range" | "compare";
export type AIPeriodSource = "explicit" | "relative" | "sticky" | "default";

export interface AIPeriod {
  mode: AIPeriodMode;
  primaryMonth: string; // YYYY-MM
  months: string[]; // YYYY-MM, urut naik, maksimal 12
  source: AIPeriodSource;
  assumed: boolean;
  label: string;
}

export interface ResolvePeriodInput {
  question: string;
  now: Date;
  availableMonths: string[];
  previous?: AIPeriod | null;
}

const MONTH_KEY_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const MAX_PERIOD_MONTHS = 12;
const JAKARTA_TIME_ZONE = "Asia/Jakarta";

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

const MONTH_SHORT_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
] as const;

const MONTH_ALIASES: Record<string, number> = {
  januari: 1,
  jan: 1,
  februari: 2,
  feb: 2,
  maret: 3,
  mar: 3,
  april: 4,
  apr: 4,
  mei: 5,
  juni: 6,
  jun: 6,
  juli: 7,
  jul: 7,
  agustus: 8,
  agu: 8,
  agt: 8,
  september: 9,
  sept: 9,
  sep: 9,
  oktober: 10,
  okt: 10,
  november: 11,
  nov: 11,
  desember: 12,
  des: 12,
};

const NUMBER_WORDS: Record<string, number> = {
  "dua belas": 12,
  sebelas: 11,
  sepuluh: 10,
  sembilan: 9,
  delapan: 8,
  tujuh: 7,
  enam: 6,
  lima: 5,
  empat: 4,
  tiga: 3,
  dua: 2,
  satu: 1,
};

const MONTH_NAME_PATTERN = Object.keys(MONTH_ALIASES)
  .sort((a, b) => b.length - a.length)
  .join("|");

const NUMBER_WORD_PATTERN = Object.keys(NUMBER_WORDS)
  .sort((a, b) => b.length - a.length)
  .join("|");

const EXPLICIT_MONTH_PATTERN = new RegExp(
  `\\b(${MONTH_NAME_PATTERN})\\b(?:\\s+(\\d{4})(?!\\d))?`,
  "gi"
);

const MONTH_RANGE_PATTERN = new RegExp(
  `\\b(\\d{1,2}|${NUMBER_WORD_PATTERN})\\s+bulan\\s+(?:terakhir|belakangan|ini|kemarin|lalu)\\b`,
  "gi"
);

const ALL_DATA_PATTERN = /\b(?:keseluruhan|semua\s+data|seluruh\s+data|semua\s+bulan)\b/gi;
const CURRENT_MONTH_PATTERN = /\bbulan\s+ini\b/gi;
const PREVIOUS_MONTH_PATTERN = /\bbulan\s+(?:lalu|kemarin|sebelumnya)\b/gi;

const RANGE_SEPARATOR_PATTERN =
  /^(?:sampai(?:\s+dengan)?|hingga|s\.?\s?d\.?|s\/d|sd|[-–-])$/i;

interface ExplicitMention {
  month: number;
  year: number | null;
  index: number;
  end: number;
}

interface RelativeMention {
  months: string[];
  isRange: boolean;
  index: number;
  end: number;
}

function isValidMonthKey(value: string): boolean {
  return MONTH_KEY_PATTERN.test(value) && Number(value.slice(0, 4)) > 0;
}

function monthKeyOf(year: number, month: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}`;
}

function monthIndex(monthKey: string): number {
  const year = Number(monthKey.slice(0, 4));
  const month = Number(monthKey.slice(5, 7));
  return year * 12 + (month - 1);
}

function monthKeyFromIndex(index: number): string {
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  return monthKeyOf(year, month);
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  if (!isValidMonthKey(monthKey)) return monthKey;
  return monthKeyFromIndex(monthIndex(monthKey) + delta);
}

export function getJakartaYearMonth(now: Date): {
  year: number;
  month: number;
} {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: JAKARTA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(now);
  const values: Record<string, number> = {};
  for (const part of parts) {
    if (part.type === "year" || part.type === "month") {
      values[part.type] = Number(part.value);
    }
  }
  return {
    year: values.year,
    month: values.month,
  };
}

export function getJakartaMonthKey(now: Date): string {
  const { year, month } = getJakartaYearMonth(now);
  return monthKeyOf(year, month);
}

function normalizeAvailableMonths(
  availableMonths: string[],
  currentMonthKey: string
): string[] {
  const unique = new Set<string>();
  for (const value of availableMonths) {
    if (!isValidMonthKey(value)) continue;
    if (value > currentMonthKey) continue;
    unique.add(value);
  }
  return Array.from(unique).sort();
}

function defaultYearForMonth(
  month: number,
  currentYear: number,
  currentMonth: number
): number {
  return month > currentMonth ? currentYear - 1 : currentYear;
}

function extractExplicitMentions(question: string): ExplicitMention[] {
  const mentions: ExplicitMention[] = [];
  const pattern = new RegExp(EXPLICIT_MONTH_PATTERN.source, "gi");
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(question)) !== null) {
    const alias = match[1].toLowerCase();
    const month = MONTH_ALIASES[alias];
    if (!month) continue;
    const year = match[2] ? Number(match[2]) : null;
    mentions.push({
      month,
      year,
      index: match.index,
      end: match.index + match[0].length,
    });
  }
  return mentions;
}

function isRangeSeparator(between: string): boolean {
  return RANGE_SEPARATOR_PATTERN.test(between.trim());
}

function expandMonthRange(startMonth: string, endMonth: string): string[] {
  const start = monthIndex(startMonth);
  const end = monthIndex(endMonth);
  const months: string[] = [];
  for (let index = start; index <= end; index += 1) {
    months.push(monthKeyFromIndex(index));
  }
  return months;
}

function finalizeMonths(months: string[]): string[] {
  const unique = Array.from(new Set(months.filter(isValidMonthKey))).sort();
  return unique.length > MAX_PERIOD_MONTHS
    ? unique.slice(-MAX_PERIOD_MONTHS)
    : unique;
}

function shortenMonth(monthKey: string): string {
  return MONTH_SHORT_NAMES[Number(monthKey.slice(5, 7)) - 1];
}

function fullMonth(monthKey: string): string {
  return `${MONTH_NAMES[Number(monthKey.slice(5, 7)) - 1]} ${monthKey.slice(0, 4)}`;
}

function joinWithAmpersand(parts: string[]): string {
  if (parts.length <= 1) return parts.join("");
  if (parts.length === 2) return `${parts[0]} & ${parts[1]}`;
  return `${parts.slice(0, -1).join(", ")} & ${parts[parts.length - 1]}`;
}

export function formatPeriodLabel(
  months: string[],
  mode: AIPeriodMode
): string {
  const validMonths = finalizeMonths(months);
  if (validMonths.length === 0) return "";
  if (mode === "single" || validMonths.length === 1) {
    return fullMonth(validMonths[0]);
  }

  const first = validMonths[0];
  const last = validMonths[validMonths.length - 1];
  const firstYear = first.slice(0, 4);
  const lastYear = last.slice(0, 4);

  if (mode === "range") {
    if (firstYear === lastYear) {
      return `${shortenMonth(first)}-${shortenMonth(last)} ${firstYear}`;
    }
    return `${shortenMonth(first)} ${firstYear}-${shortenMonth(last)} ${lastYear}`;
  }

  if (firstYear === lastYear) {
    const names = validMonths.map(shortenMonth);
    return `${joinWithAmpersand(names)} ${firstYear}`;
  }
  return joinWithAmpersand(
    validMonths.map((month) => `${shortenMonth(month)} ${month.slice(0, 4)}`)
  );
}

function buildPeriod(
  monthsInput: string[],
  mode: AIPeriodMode,
  source: AIPeriodSource,
  assumed: boolean
): AIPeriod {
  const months = finalizeMonths(monthsInput);
  const normalizedMode: AIPeriodMode =
    months.length <= 1 ? "single" : mode;
  return {
    mode: normalizedMode,
    primaryMonth: months[months.length - 1],
    months,
    source,
    assumed,
    label: formatPeriodLabel(months, normalizedMode),
  };
}

function resolveExplicit(
  question: string,
  mentions: ExplicitMention[],
  currentYear: number,
  currentMonth: number
): AIPeriod {
  const anchor = mentions[mentions.length - 1];
  const lastExplicitYear = mentions.reduce<number | null>(
    (last, mention) => (mention.year !== null ? mention.year : last),
    null
  );

  let anchorYear: number;
  if (anchor.year !== null) {
    anchorYear = anchor.year;
  } else if (lastExplicitYear !== null) {
    anchorYear = lastExplicitYear;
  } else {
    anchorYear = defaultYearForMonth(
      anchor.month,
      currentYear,
      currentMonth
    );
  }

  const resolved: string[] = [];
  for (const mention of mentions) {
    const year =
      mention.year ?? anchorYear - (mention.month > anchor.month ? 1 : 0);
    resolved.push(monthKeyOf(year, mention.month));
  }

  const uniqueMonths = finalizeMonths(resolved);
  if (uniqueMonths.length <= 1) {
    return buildPeriod(uniqueMonths, "single", "explicit", false);
  }

  let isRange = true;
  for (let index = 1; index < mentions.length; index += 1) {
    const between = question.slice(
      mentions[index - 1].end,
      mentions[index].index
    );
    if (!isRangeSeparator(between)) {
      isRange = false;
      break;
    }
  }

  if (!isRange) {
    return buildPeriod(uniqueMonths, "compare", "explicit", false);
  }

  const rangeMonths = expandMonthRange(
    uniqueMonths[0],
    uniqueMonths[uniqueMonths.length - 1]
  );
  return buildPeriod(rangeMonths, "range", "explicit", false);
}

function resolveRelative(
  question: string,
  availableMonths: string[],
  currentMonthKey: string
): AIPeriod | null {
  let matches: RelativeMention[] = [];

  const currentPattern = new RegExp(CURRENT_MONTH_PATTERN.source, "gi");
  let match: RegExpExecArray | null;
  while ((match = currentPattern.exec(question)) !== null) {
    matches.push({
      months: [currentMonthKey],
      isRange: false,
      index: match.index,
      end: match.index + match[0].length,
    });
  }

  const previousPattern = new RegExp(PREVIOUS_MONTH_PATTERN.source, "gi");
  while ((match = previousPattern.exec(question)) !== null) {
    matches.push({
      months: [shiftMonthKey(currentMonthKey, -1)],
      isRange: false,
      index: match.index,
      end: match.index + match[0].length,
    });
  }

  const rangePattern = new RegExp(MONTH_RANGE_PATTERN.source, "gi");
  while ((match = rangePattern.exec(question)) !== null) {
    const rawValue = match[1].toLowerCase();
    const requested = /^\d+$/.test(rawValue)
      ? Number(rawValue)
      : NUMBER_WORDS[rawValue];
    if (!Number.isFinite(requested) || requested <= 0) continue;
    const count = Math.min(Math.floor(requested), MAX_PERIOD_MONTHS);
    const endMonth = shiftMonthKey(currentMonthKey, -1);
    const startMonth = shiftMonthKey(endMonth, -(count - 1));
    matches.push({
      months: expandMonthRange(startMonth, endMonth),
      isRange: count > 1,
      index: match.index,
      end: match.index + match[0].length,
    });
  }

  const allDataPattern = new RegExp(ALL_DATA_PATTERN.source, "gi");
  while ((match = allDataPattern.exec(question)) !== null) {
    const months =
      availableMonths.length > 0
        ? availableMonths.slice(-MAX_PERIOD_MONTHS)
        : [currentMonthKey];
    matches.push({
      months,
      isRange: months.length > 1,
      index: match.index,
      end: match.index + match[0].length,
    });
  }

  // "3 bulan ini/kemarin/lalu" juga cocok dengan pola "bulan ini/kemarin/lalu".
  // Buang kecocokan tunggal yang berada di dalam rentang berangka.
  matches = matches.filter(
    (match) =>
      !matches.some(
        (outer) =>
          outer !== match &&
          outer.isRange &&
          outer.index <= match.index &&
          match.end <= outer.end
      )
  );

  if (matches.length === 0) return null;

  matches.sort((a, b) => a.index - b.index);

  if (matches.length === 1) {
    const only = matches[0];
    return buildPeriod(
      only.months,
      only.months.length > 1 ? "range" : "single",
      "relative",
      false
    );
  }

  let isRange = true;
  for (let index = 1; index < matches.length; index += 1) {
    const between = question.slice(
      matches[index - 1].end,
      matches[index].index
    );
    if (!isRangeSeparator(between)) {
      isRange = false;
      break;
    }
  }

  const combined = finalizeMonths(matches.flatMap((item) => item.months));
  if (combined.length <= 1) {
    return buildPeriod(combined, "single", "relative", false);
  }
  if (isRange) {
    return buildPeriod(
      expandMonthRange(combined[0], combined[combined.length - 1]),
      "range",
      "relative",
      false
    );
  }
  return buildPeriod(combined, "compare", "relative", false);
}

function sanitizePreviousPeriod(previous?: AIPeriod | null): AIPeriod | null {
  if (!previous) return null;
  const months = finalizeMonths(previous.months ?? []);
  if (months.length === 0) return null;
  if (
    previous.mode !== "single" &&
    previous.mode !== "range" &&
    previous.mode !== "compare"
  ) {
    return null;
  }
  return buildPeriod(
    months,
    previous.mode,
    "sticky",
    Boolean(previous.assumed)
  );
}

function resolveDefault(
  availableMonths: string[],
  currentMonthKey: string
): AIPeriod {
  if (availableMonths.length === 0) {
    return buildPeriod([currentMonthKey], "single", "default", false);
  }
  if (availableMonths.includes(currentMonthKey)) {
    return buildPeriod([currentMonthKey], "single", "default", false);
  }
  return buildPeriod(
    [availableMonths[availableMonths.length - 1]],
    "single",
    "default",
    true
  );
}

/**
 * Tentukan periode analisis dari pertanyaan.
 *
 * Urutan prioritas: bulan eksplisit > periode relatif > periode pesan
 * sebelumnya (sticky) > bulan berjalan/default.
 */
export function resolvePeriod(input: ResolvePeriodInput): AIPeriod {
  const now = input.now;
  const current =
    now instanceof Date && !Number.isNaN(now.getTime())
      ? getJakartaYearMonth(now)
      : getJakartaYearMonth(new Date());
  const currentMonthKey = monthKeyOf(current.year, current.month);
  const availableMonths = normalizeAvailableMonths(
    input.availableMonths,
    currentMonthKey
  );

  const explicitMentions = extractExplicitMentions(input.question);
  if (explicitMentions.length > 0) {
    return resolveExplicit(
      input.question,
      explicitMentions,
      current.year,
      current.month
    );
  }

  const relative = resolveRelative(
    input.question,
    availableMonths,
    currentMonthKey
  );
  if (relative) return relative;

  const sticky = sanitizePreviousPeriod(input.previous);
  if (sticky) return sticky;

  return resolveDefault(availableMonths, currentMonthKey);
}
