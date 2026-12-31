/**
 * Myro Educational Platform — Authoritative UTC & DST-Aware Local Time Service
 *
 * - Always generates and persists timestamps in UTC (ISO 8601 + epoch ms).
 * - Converts UTC into any valid IANA timezone using Intl.DateTimeFormat
 *   (e.g., 'Europe/London' automatically handles GMT UTC+0 and BST UTC+1 DST transitions;
 *    'Africa/Nairobi' handles EAT UTC+3).
 * - Never hardcodes UTC+0 or fixed development dates.
 */

'use strict';

const DEFAULT_TIMEZONE = 'Africa/Nairobi';

function isValidTimeZone(tz) {
  if (!tz || typeof tz !== 'string') return false;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch (_) {
    return false;
  }
}

function resolveTimeZone(tz) {
  if (isValidTimeZone(tz)) return tz;
  return DEFAULT_TIMEZONE;
}

function toDate(input, fallbackMs = Date.now()) {
  if (input instanceof Date && !isNaN(input.getTime())) return input;
  if (typeof input === 'number' && Number.isFinite(input)) return new Date(input);
  if (typeof input === 'string' && input.trim()) {
    const parsed = new Date(input);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return new Date(fallbackMs);
}

/**
 * Returns YYYY-MM-DD in the specified IANA timezone (DST-aware).
 */
function getLocalDateKey(utcInput = Date.now(), timeZone = DEFAULT_TIMEZONE) {
  const tz = resolveTimeZone(timeZone);
  const d = toDate(utcInput);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(d);
  const y = parts.find(p => p.type === 'year')?.value || '1970';
  const m = parts.find(p => p.type === 'month')?.value || '01';
  const day = parts.find(p => p.type === 'day')?.value || '01';
  return `${y}-${m}-${day}`;
}

/**
 * Formats a UTC timestamp into human-readable local date + time + timezone abbreviation (e.g., GMT / BST / EAT).
 */
function formatLocalDateTime(utcInput = Date.now(), timeZone = DEFAULT_TIMEZONE) {
  const tz = resolveTimeZone(timeZone);
  const d = toDate(utcInput);
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZoneName: 'short'
  }).format(d);
}

function formatLocalDateLong(utcInput = Date.now(), timeZone = DEFAULT_TIMEZONE) {
  const tz = resolveTimeZone(timeZone);
  const d = toDate(utcInput);
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(d);
}

function formatAccountCreated(utcInput = Date.now(), timeZone = DEFAULT_TIMEZONE) {
  const tz = resolveTimeZone(timeZone);
  const d = toDate(utcInput);
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    month: 'long',
    year: 'numeric'
  }).format(d);
}

/**
 * Returns an unambiguous human-readable timezone display label for customer-facing emails & UI.
 * Never labels a converted local time as "UTC"!
 * Examples:
 *   Africa/Nairobi -> "East Africa Time (EAT, UTC+3)"
 *   Europe/London  -> "Greenwich Mean Time (GMT, UTC+0)" or "British Summer Time (BST, UTC+1)"
 *   UTC / Etc/UTC  -> "UTC"
 */
function getExplicitTimeZoneLabel(utcInput = Date.now(), timeZone = 'Africa/Nairobi') {
  const tz = resolveTimeZone(timeZone);
  const d = toDate(utcInput);
  if (tz === 'UTC' || tz === 'Etc/UTC') return 'UTC';
  const offsetMins = getTimeZoneOffsetMinutes(d, tz);
  const sign = offsetMins >= 0 ? '+' : '-';
  const absMins = Math.abs(offsetMins);
  const offH = Math.floor(absMins / 60);
  const offM = absMins % 60;
  const offsetTag = offM === 0 ? `UTC${sign}${offH}` : `UTC${sign}${offH}:${String(offM).padStart(2, '0')}`;

  if (tz === 'Africa/Nairobi') {
    return `East Africa Time (EAT, ${offsetTag})`;
  }
  if (tz === 'Europe/London') {
    return offsetMins === 60
      ? `British Summer Time (BST, ${offsetTag})`
      : `Greenwich Mean Time (GMT, ${offsetTag})`;
  }
  try {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, timeZoneName: 'long' }).formatToParts(d);
    const longName = parts.find(p => p.type === 'timeZoneName')?.value;
    if (longName) return `${longName} (${offsetTag})`;
  } catch (_e) {}
  return `${tz} (${offsetTag})`;
}

/**
 * Authoritative single-source customer-facing email & dashboard timestamp formatter.
 * Example: "24 November 2026 at 10:00 AM East Africa Time (EAT, UTC+3)"
 * Always derives directly from a canonical UTC ISO timestamp and explicitly identifies the timezone.
 */
function formatAuthoritativeDateTime(utcInput = Date.now(), timeZone = 'Africa/Nairobi') {
  const tz = resolveTimeZone(timeZone);
  const d = toDate(utcInput);
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).formatToParts(d);
  const get = (t) => parts.find(p => p.type === t)?.value || '';
  const day = get('day');
  const month = get('month');
  const year = get('year');
  const hour = get('hour');
  const minute = get('minute');
  const dayPeriod = String(get('dayPeriod') || '').toUpperCase();
  const tzLabel = getExplicitTimeZoneLabel(d, tz);
  return tzLabel === 'UTC'
    ? `${day} ${month} ${year} at ${hour}:${minute} ${dayPeriod} UTC`
    : `${day} ${month} ${year} at ${hour}:${minute} ${dayPeriod}, ${tzLabel}`;
}

/**
 * Authoritative UTC ISO trial expiry calculator (exact 3 * 24 hours = 72 hours).
 * Single backend calculation — never independently recalculated in emails or frontend.
 */
function computeTrialWindowUtc(startUtcInput = Date.now(), durationDays = 3) {
  const startDate = toDate(startUtcInput);
  const durationMs = durationDays * 24 * 60 * 60 * 1000;
  const endDate = new Date(startDate.getTime() + durationMs);
  return {
    trialStartedAtUtc: startDate.toISOString(),
    trialExpiresAtUtc: endDate.toISOString(),
    durationDays,
    durationHours: durationDays * 24,
    durationMs
  };
}

/**
 * Returns exact UTC offset in minutes for a given instant in a given IANA timezone
 * (e.g. Europe/London returns 0 in January GMT and +60 in July BST).
 */
function getTimeZoneOffsetMinutes(utcInput = Date.now(), timeZone = DEFAULT_TIMEZONE) {
  const tz = resolveTimeZone(timeZone);
  const d = toDate(utcInput);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(d);
  const get = (t) => Number(parts.find(p => p.type === t)?.value || 0);
  const asUtcMs = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  const truncatedUtcMs = Math.floor(d.getTime() / 1000) * 1000;
  return Math.round((asUtcMs - truncatedUtcMs) / 60000);
}

function getLocalHour(utcInput = Date.now(), timeZone = DEFAULT_TIMEZONE) {
  const tz = resolveTimeZone(timeZone);
  const d = toDate(utcInput);
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      hour: 'numeric',
      hourCycle: 'h23'
    }).formatToParts(d);
    const hVal = Number(parts.find(p => p.type === 'hour')?.value);
    if (Number.isFinite(hVal)) return hVal === 24 ? 0 : hVal;
  } catch (_e) {}
  return d.getUTCHours();
}

/**
 * Authoritative local-time greeting:
 *   05:00–11:59 => Good morning
 *   12:00–16:59 => Good afternoon
 *   17:00–04:59 => Good evening
 */
function getTimeGreeting(utcInput = Date.now(), timeZone = DEFAULT_TIMEZONE) {
  const hr = getLocalHour(utcInput, timeZone);
  if (hr >= 5 && hr < 12) return 'Good morning';
  if (hr >= 12 && hr < 17) return 'Good afternoon';
  return 'Good evening';
}

function getServerTimeSnapshot(timeZone = DEFAULT_TIMEZONE, nowMsOverride = null) {
  const tz = resolveTimeZone(timeZone);
  const nowMs = (typeof nowMsOverride === 'number' && Number.isFinite(nowMsOverride)) ? nowMsOverride : Date.now();
  const nowDate = new Date(nowMs);
  const offsetMinutes = getTimeZoneOffsetMinutes(nowMs, tz);
  return {
    serverUtcIso: nowDate.toISOString(),
    serverEpochMs: nowMs,
    timeZone: tz,
    timeZoneLabel: getExplicitTimeZoneLabel(nowMs, tz),
    offsetMinutes,
    isDstActive: tz === 'Europe/London' ? offsetMinutes === 60 : null,
    localDateKey: getLocalDateKey(nowMs, tz),
    localDateLong: formatLocalDateLong(nowMs, tz),
    localDateTime: formatLocalDateTime(nowMs, tz),
    localHour: getLocalHour(nowMs, tz),
    greeting: getTimeGreeting(nowMs, tz)
  };
}

function computeCountdown(targetUtcInput, nowMsOverride = null) {
  const nowMs = (typeof nowMsOverride === 'number' && Number.isFinite(nowMsOverride)) ? nowMsOverride : Date.now();
  const targetMs = toDate(targetUtcInput, nowMs).getTime();
  const remainingMs = Math.max(0, targetMs - nowMs);
  const expired = nowMs >= targetMs;
  const remainingSeconds = expired ? 0 : Math.ceil(remainingMs / 1000);
  const h = String(Math.floor(remainingSeconds / 3600)).padStart(2, '0');
  const m = String(Math.floor((remainingSeconds % 3600) / 60)).padStart(2, '0');
  const s = String(remainingSeconds % 60).padStart(2, '0');
  return {
    targetUtcIso: new Date(targetMs).toISOString(),
    serverUtcIso: new Date(nowMs).toISOString(),
    remainingMs,
    remainingSeconds,
    formattedRemaining: `${h}:${m}:${s}`,
    expired
  };
}

module.exports = {
  DEFAULT_TIMEZONE,
  isValidTimeZone,
  resolveTimeZone,
  getLocalDateKey,
  getLocalHour,
  getTimeGreeting,
  formatLocalDateTime,
  formatLocalDateLong,
  formatAccountCreated,
  getExplicitTimeZoneLabel,
  formatAuthoritativeDateTime,
  computeTrialWindowUtc,
  getTimeZoneOffsetMinutes,
  getServerTimeSnapshot,
  computeCountdown
};
