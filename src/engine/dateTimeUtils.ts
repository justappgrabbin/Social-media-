export interface LocalDateTimeParts {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  hour: number; // 0..23
  minute: number; // 0..59
  second: number; // 0..59
  dayOfWeek: number; // 1 (Mon) .. 7 (Sun) matching java.time.DayOfWeek
}

/**
 * Parses YYYY-MM-DD and HH:mm strings with strict safe defaults.
 */
export function parseBirthDateString(birthDate: string): { year: number; month: number; day: number } {
  const m = birthDate.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!m) return { year: 1990, month: 6, day: 15 };
  return {
    year: Math.min(2200, Math.max(1800, parseInt(m[1], 10) || 1990)),
    month: Math.min(12, Math.max(1, parseInt(m[2], 10) || 6)),
    day: Math.min(31, Math.max(1, parseInt(m[3], 10) || 15)),
  };
}

export function parseBirthTimeString(birthTime: string): { hour: number; minute: number } {
  const m = birthTime.trim().match(/^(\d{1,2}):(\d{1,2})$/);
  if (!m) return { hour: 12, minute: 0 };
  return {
    hour: Math.min(23, Math.max(0, parseInt(m[1], 10) || 0)),
    minute: Math.min(59, Math.max(0, parseInt(m[2], 10) || 0)),
  };
}

export function formatIsoDateUtc(epochMs: number): string {
  const d = new Date(epochMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatUtcTimestamp(epochMs: number): string {
  const d = new Date(epochMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${y}-${m}-${day} ${hh}:${mm} UTC`;
}

export function zonedPartsFromEpoch(epochMs: number, timezoneId: string, fallbackOffsetMinutes = 0): LocalDateTimeParts {
  try {
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: timezoneId,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      weekday: "short",
      hour12: false,
    });
    const parts = fmt.formatToParts(new Date(epochMs));
    const map: Record<string, string> = {};
    for (const p of parts) map[p.type] = p.value;
    const year = parseInt(map.year, 10);
    const month = parseInt(map.month, 10);
    const day = parseInt(map.day, 10);
    let hour = parseInt(map.hour, 10);
    if (hour === 24) hour = 0;
    const minute = parseInt(map.minute, 10);
    const second = parseInt(map.second, 10);
    const wdMap: Record<string, number> = {
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
      Sun: 7,
    };
    const dayOfWeek = wdMap[map.weekday] ?? isoDayOfWeekUtc(Date.UTC(year, month - 1, day));
    return { year, month, day, hour, minute, second, dayOfWeek };
  } catch {
    const shifted = new Date(epochMs + fallbackOffsetMinutes * 60_000);
    return {
      year: shifted.getUTCFullYear(),
      month: shifted.getUTCMonth() + 1,
      day: shifted.getUTCDate(),
      hour: shifted.getUTCHours(),
      minute: shifted.getUTCMinutes(),
      second: shifted.getUTCSeconds(),
      dayOfWeek: isoDayOfWeekUtc(shifted.getTime()),
    };
  }
}

function isoDayOfWeekUtc(epochMs: number): number {
  const jsDay = new Date(epochMs).getUTCDay(); // 0 Sun .. 6 Sat
  return jsDay === 0 ? 7 : jsDay;
}

/**
 * Resolves a local wall-clock birth date/time in an IANA timezone to exact UTC epoch ms
 * and actual UTC offset in minutes/hours using iterative Intl convergence (handling historical DST).
 */
export function resolveZonedBirthInstant(
  birthDate: string,
  birthTime: string,
  timezoneId: string,
  fallbackOffsetMinutes: number
): { utcEpochMs: number; offsetMinutes: number; utcOffsetHours: number; utcFormatted: string } {
  const { year, month, day } = parseBirthDateString(birthDate);
  const { hour, minute } = parseBirthTimeString(birthTime);
  const targetAsUtcMs = Date.UTC(year, month - 1, day, hour, minute, 0, 0);

  let resolvedMs = targetAsUtcMs - fallbackOffsetMinutes * 60_000;
  let usedIntl = false;
  try {
    // Test whether timezoneId is recognized by Intl
    new Intl.DateTimeFormat("en-US", { timeZone: timezoneId }).format(new Date(resolvedMs));
    let guess = targetAsUtcMs - fallbackOffsetMinutes * 60_000;
    for (let i = 0; i < 3; i++) {
      const p = zonedPartsFromEpoch(guess, timezoneId, fallbackOffsetMinutes);
      const renderedAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second, 0);
      const diff = targetAsUtcMs - renderedAsUtc;
      guess += diff;
      if (Math.abs(diff) < 1000) break;
    }
    resolvedMs = guess;
    usedIntl = true;
  } catch {
    usedIntl = false;
  }

  const offsetMinutes = usedIntl
    ? Math.round((targetAsUtcMs - resolvedMs) / 60_000)
    : fallbackOffsetMinutes;

  return {
    utcEpochMs: resolvedMs,
    offsetMinutes,
    utcOffsetHours: offsetMinutes / 60,
    utcFormatted: formatUtcTimestamp(resolvedMs),
  };
}

export function browserLocalDateYmd(nowMs: number = Date.now()): string {
  const d = new Date(nowMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function browserLocalHhMm(nowMs: number = Date.now()): string {
  const d = new Date(nowMs);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function ymdAddDays(ymd: string, deltaDays: number): string {
  const { year, month, day } = parseBirthDateString(ymd);
  const ms = Date.UTC(year, month - 1, day) + deltaDays * 86_400_000;
  return formatIsoDateUtc(ms);
}

/**
 * Pure synchronous SHA-256 returning lowercase 64-char hex digest.
 */
export function sha256HexSync(input: string): string {
  const utf8 = new TextEncoder().encode(input);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);

  const bitLen = utf8.length * 8;
  const paddedLen = Math.ceil((utf8.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(utf8);
  padded[utf8.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const W = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      W[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return Array.from(H)
    .map((word) => word.toString(16).padStart(8, "0"))
    .join("");
}
