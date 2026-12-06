import express from 'express';
import fs from 'fs';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load firebase-applet-config.json safely for token verification (no IAM required)
let firebaseProjectId = '';
try {
  const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
    if (raw.projectId && raw.projectId !== 'remixed-project-id') {
      firebaseProjectId = raw.projectId;
    }
  }
} catch {
  // Ignore missing config during initial bootstrap
}

if (firebaseProjectId) {
  if (!getApps().length) {
    initializeApp({ projectId: firebaseProjectId });
  } else {
    getApp();
  }
}

const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '1mb' }));

// Basic in-memory rate limiter for API protection
const rateHits = new Map<string, { count: number; resetAt: number }>();
function rateLimit(maxHits: number, windowMs: number) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const key = `${req.ip || 'unknown'}:${req.path}`;
    const now = Date.now();
    const record = rateHits.get(key);
    if (!record || record.resetAt < now) {
      rateHits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (record.count >= maxHits) {
      return res.status(429).json({ error: 'تم تجاوز الحد المسموح من الطلبات، يرجى الانتظار قليلاً.' });
    }
    record.count += 1;
    return next();
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'eileen-store-api', timestamp: new Date().toISOString() });
});

const FX_CACHE_TTL_MS = 30 * 60 * 1000;
const FX_MIN_FORCE_GAP_MS = 30 * 1000;

const DEFAULT_SERVER_FX_RATES: Record<string, number> = {
  USD: 1,
  ILS: 3.7,
  SAR: 3.75,
  AED: 3.6725,
  KWD: 0.307,
  QAR: 3.64,
  BHD: 0.376,
  OMR: 0.385,
  JOD: 0.709,
  EGP: 49.5,
  MAD: 9.95,
  TND: 3.12,
  DZD: 134.5,
  LYD: 4.85,
  EUR: 0.92,
  GBP: 0.79,
  CHF: 0.88,
  TRY: 34.5,
  CAD: 1.39,
  AUD: 1.54,
  NZD: 1.67,
  JPY: 152,
  CNY: 7.22,
  KRW: 1385,
  INR: 84.3,
  PKR: 278,
  MYR: 4.42,
  SGD: 1.33,
  SEK: 10.7,
  NOK: 11.0,
  DKK: 6.86,
  PLN: 4.02,
  BRL: 5.75,
  MXN: 20.1,
  ZAR: 17.8,
  RUB: 97,
};

interface CachedFxRate {
  rate: number;
  rates: Record<string, number>;
  source: 'frankfurter' | 'open-er-api' | 'fallback';
  live: boolean;
  updatedAt: string;
  fetchedAtMs: number;
  expiresAt: number;
}

let fxCache: CachedFxRate | null = null;

function isSaneUsdToIlsRate(val: unknown): val is number {
  return typeof val === 'number' && Number.isFinite(val) && val >= 2.0 && val <= 6.0;
}

function sanitizeRatesMap(rawRates: Record<string, unknown> | undefined): Record<string, number> {
  const merged: Record<string, number> = { ...DEFAULT_SERVER_FX_RATES };
  if (!rawRates) return merged;
  for (const [k, v] of Object.entries(rawRates)) {
    if (typeof v === 'number' && Number.isFinite(v) && v > 0 && v < 1_000_000) {
      merged[k.toUpperCase()] = Math.round(v * 10000) / 10000;
    }
  }
  merged.USD = 1;
  return merged;
}

async function fetchGlobalUsdToIlsRate(): Promise<{
  rate: number;
  rates: Record<string, number>;
  source: 'frankfurter' | 'open-er-api' | 'fallback';
  live: boolean;
}> {
  // Primary: open.er-api covers 160+ world currencies including SAR, AED, JOD, EGP, ILS, EUR, GBP, TRY
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: AbortSignal.timeout(3000),
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = (await res.json()) as { result?: string; rates?: Record<string, unknown> };
      const raw = data.rates?.ILS;
      if (data.result === 'success' && isSaneUsdToIlsRate(raw)) {
        const rates = sanitizeRatesMap(data.rates);
        rates.ILS = Math.round(raw * 1000) / 1000;
        return {
          rate: rates.ILS,
          rates,
          source: 'open-er-api',
          live: true,
        };
      }
    }
  } catch {
    // Fallback to Frankfurter below
  }

  try {
    const res = await fetch(
      'https://api.frankfurter.app/latest?from=USD&to=ILS,EUR,GBP,TRY,CAD,AUD,CHF,JPY,PLN,SEK,NOK,DKK,BRL,MXN,ZAR,INR,CNY,KRW,MYR,SGD',
      {
        signal: AbortSignal.timeout(3000),
        headers: { Accept: 'application/json' },
      }
    );
    if (res.ok) {
      const data = (await res.json()) as { rates?: Record<string, unknown> };
      const raw = data.rates?.ILS;
      if (isSaneUsdToIlsRate(raw)) {
        const rates = sanitizeRatesMap(data.rates);
        rates.ILS = Math.round(raw * 1000) / 1000;
        return {
          rate: rates.ILS,
          rates,
          source: 'frankfurter',
          live: true,
        };
      }
    }
  } catch {
    // Fallback cleanly below
  }

  return {
    rate: fxCache?.rate || 3.7,
    rates: fxCache?.rates || { ...DEFAULT_SERVER_FX_RATES },
    source: 'fallback',
    live: false,
  };
}

app.get('/api/exchange-rate', rateLimit(60, 60_000), async (req, res) => {
  const now = Date.now();
  const force = req.query.force === '1' || req.query.force === 'true';
  const canUseCache =
    fxCache &&
    fxCache.expiresAt > now &&
    (!force || now - fxCache.fetchedAtMs < FX_MIN_FORCE_GAP_MS);

  if (canUseCache && fxCache) {
    return res.json({
      base: 'USD',
      quote: 'ILS',
      rate: fxCache.rate,
      rates: fxCache.rates,
      updatedAt: fxCache.updatedAt,
      nextUpdateAt: new Date(fxCache.expiresAt).toISOString(),
      refreshIntervalMinutes: 30,
      source: fxCache.source,
      live: fxCache.live,
    });
  }

  const fetched = await fetchGlobalUsdToIlsRate();
  const updatedAt = new Date(now).toISOString();
  const expiresAt = now + FX_CACHE_TTL_MS;

  fxCache = {
    rate: fetched.rate,
    rates: fetched.rates,
    source: fetched.source,
    live: fetched.live,
    updatedAt,
    fetchedAtMs: now,
    expiresAt,
  };

  return res.json({
    base: 'USD',
    quote: 'ILS',
    rate: fxCache.rate,
    rates: fxCache.rates,
    updatedAt: fxCache.updatedAt,
    nextUpdateAt: new Date(expiresAt).toISOString(),
    refreshIntervalMinutes: 30,
    source: fxCache.source,
    live: fxCache.live,
  });
});


type GeoLang = 'ar' | 'en' | 'fr' | 'tr' | 'es' | 'de';

interface CachedGeoResponse {
  ip: string;
  countryCode: string | null;
  countryNameEn: string | null;
  city: string | null;
  language: GeoLang;
  source: 'proxy-header' | 'ip-lookup' | 'browser-fallback';
  expiresAt: number;
}

const geoCache = new Map<string, CachedGeoResponse>();

const ARABIC_COUNTRIES = new Set([
  'PS', 'JO', 'SA', 'AE', 'EG', 'KW', 'QA', 'BH', 'OM', 'LB',
  'SY', 'IQ', 'YE', 'MA', 'DZ', 'TN', 'LY', 'SD', 'MR', 'SO', 'DJ', 'KM',
]);
const FRENCH_COUNTRIES = new Set([
  'FR', 'BE', 'LU', 'MC', 'HT', 'SN', 'CI', 'CM', 'ML', 'BF', 'NE', 'TG', 'BJ', 'MG', 'CD', 'CG', 'GA', 'GN', 'TD', 'CF', 'BI', 'RW', 'MU',
]);
const TURKISH_COUNTRIES = new Set(['TR']);
const SPANISH_COUNTRIES = new Set([
  'ES', 'MX', 'AR', 'CO', 'CL', 'PE', 'VE', 'EC', 'GT', 'CU', 'BO', 'DO', 'HN', 'PY', 'SV', 'NI', 'CR', 'PA', 'UY', 'PR', 'GQ',
]);
const GERMAN_COUNTRIES = new Set(['DE', 'AT', 'CH', 'LI']);

function resolveLangFromCountry(countryCode: string | null, acceptLangHeader?: string): GeoLang {
  const cc = (countryCode || '').toUpperCase();
  if (ARABIC_COUNTRIES.has(cc)) return 'ar';
  if (FRENCH_COUNTRIES.has(cc)) return 'fr';
  if (TURKISH_COUNTRIES.has(cc)) return 'tr';
  if (SPANISH_COUNTRIES.has(cc)) return 'es';
  if (GERMAN_COUNTRIES.has(cc)) return 'de';
  if (cc) return 'en';

  const header = (acceptLangHeader || '').toLowerCase();
  if (header.startsWith('ar') || header.includes(',ar')) return 'ar';
  if (header.startsWith('fr')) return 'fr';
  if (header.startsWith('tr')) return 'tr';
  if (header.startsWith('es')) return 'es';
  if (header.startsWith('de')) return 'de';
  if (header.startsWith('en')) return 'en';
  return 'ar';
}

function normalizeCandidateIp(raw: string | undefined | null): string | null {
  if (!raw) return null;
  let cleaned = raw.trim();
  if (cleaned.startsWith('::ffff:')) {
    cleaned = cleaned.slice(7);
  }
  if (net.isIP(cleaned) === 0) return null;
  return cleaned;
}

function isPublicIpAddress(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return false;
    const [a, b] = parts;
    if (a === 10 || a === 127 || a === 0) return false;
    if (a === 169 && b === 254) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a === 100 && b >= 64 && b <= 127) return false;
    return true;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === '::1' || lower === '::') return false;
    if (lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80')) return false;
    return true;
  }
  return false;
}

function extractClientIpFromReq(req: express.Request): string | null {
  const cfIp = normalizeCandidateIp(
    Array.isArray(req.headers['cf-connecting-ip'])
      ? req.headers['cf-connecting-ip'][0]
      : req.headers['cf-connecting-ip']
  );
  if (cfIp && isPublicIpAddress(cfIp)) return cfIp;

  const xffRaw = req.headers['x-forwarded-for'];
  const xffStr = Array.isArray(xffRaw) ? xffRaw[0] : xffRaw;
  if (xffStr) {
    for (const part of xffStr.split(',')) {
      const candidate = normalizeCandidateIp(part);
      if (candidate && isPublicIpAddress(candidate)) return candidate;
    }
  }

  const realIp = normalizeCandidateIp(
    Array.isArray(req.headers['x-real-ip'])
      ? req.headers['x-real-ip'][0]
      : req.headers['x-real-ip']
  );
  if (realIp && isPublicIpAddress(realIp)) return realIp;

  const reqIp = normalizeCandidateIp(req.ip || req.socket.remoteAddress);
  return reqIp;
}

function maskIpForDisplay(ip: string): string {
  if (!ip) return '';
  if (net.isIPv4(ip)) {
    const parts = ip.split('.');
    return `${parts[0]}.${parts[1]}.*.*`;
  }
  const chunks = ip.split(':').filter(Boolean);
  return chunks.length >= 2 ? `${chunks[0]}:${chunks[1]}::*` : ip;
}

async function lookupIpGeolocation(publicIp: string | null): Promise<{
  ip: string | null;
  countryCode: string | null;
  countryNameEn: string | null;
  city: string | null;
} | null> {
  const targetPath = publicIp ? `/${encodeURIComponent(publicIp)}` : '/';
  try {
    const res = await fetch(`https://ipwho.is${targetPath}`, {
      signal: AbortSignal.timeout(2500),
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = (await res.json()) as {
        success?: boolean;
        ip?: string;
        country_code?: string;
        country?: string;
        city?: string;
      };
      if (data.success !== false && data.country_code) {
        return {
          ip: data.ip || publicIp,
          countryCode: data.country_code.toUpperCase(),
          countryNameEn: data.country || null,
          city: data.city || null,
        };
      }
    }
  } catch {
    // Fallback to ipapi.co below
  }

  try {
    const fallbackUrl = publicIp
      ? `https://ipapi.co/${encodeURIComponent(publicIp)}/json/`
      : 'https://ipapi.co/json/';
    const res = await fetch(fallbackUrl, {
      signal: AbortSignal.timeout(2500),
      headers: { Accept: 'application/json', 'User-Agent': 'eileen-store/1.0' },
    });
    if (res.ok) {
      const data = (await res.json()) as {
        ip?: string;
        country_code?: string;
        country_name?: string;
        city?: string;
        error?: boolean;
      };
      if (!data.error && data.country_code) {
        return {
          ip: data.ip || publicIp,
          countryCode: data.country_code.toUpperCase(),
          countryNameEn: data.country_name || null,
          city: data.city || null,
        };
      }
    }
  } catch {
    // Ignore upstream geo outage and fall back cleanly
  }

  return null;
}

app.get('/api/geo', rateLimit(60, 60_000), async (req, res) => {
  const rawIp = extractClientIpFromReq(req);
  const publicIp = rawIp && isPublicIpAddress(rawIp) ? rawIp : null;

  const headerCountryRaw =
    req.headers['cf-ipcountry'] ||
    req.headers['x-appengine-country'] ||
    req.headers['x-vercel-ip-country'] ||
    req.headers['cloudfront-viewer-country'];
  const headerCountry =
    typeof headerCountryRaw === 'string' &&
    /^[A-Z]{2}$/i.test(headerCountryRaw.trim()) &&
    !['XX', 'ZZ', 'T1'].includes(headerCountryRaw.trim().toUpperCase())
      ? headerCountryRaw.trim().toUpperCase()
      : null;

  const cacheKey = publicIp || (headerCountry ? `hdr:${headerCountry}` : 'local');
  const cached = geoCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return res.json({
      ipMasked: cached.ip ? maskIpForDisplay(cached.ip) : null,
      countryCode: cached.countryCode,
      countryNameEn: cached.countryNameEn,
      city: cached.city,
      language: cached.language,
      source: cached.source,
    });
  }

  const acceptLanguage =
    typeof req.headers['accept-language'] === 'string' ? req.headers['accept-language'] : '';

  const lookedUp = await lookupIpGeolocation(publicIp);
  const resolvedIp = lookedUp?.ip || publicIp || rawIp || null;
  const resolvedCountry = lookedUp?.countryCode || headerCountry || null;
  const source: CachedGeoResponse['source'] = lookedUp?.countryCode
    ? 'ip-lookup'
    : headerCountry
      ? 'proxy-header'
      : 'browser-fallback';
  const language = resolveLangFromCountry(resolvedCountry, acceptLanguage);

  const entry: CachedGeoResponse = {
    ip: resolvedIp || '',
    countryCode: resolvedCountry,
    countryNameEn: lookedUp?.countryNameEn || null,
    city: lookedUp?.city || null,
    language,
    source,
    expiresAt: Date.now() + 30 * 60 * 1000,
  };

  if (geoCache.size > 500) {
    const oldestKey = geoCache.keys().next().value;
    if (oldestKey) geoCache.delete(oldestKey);
  }
  geoCache.set(cacheKey, entry);

  return res.json({
    ipMasked: resolvedIp ? maskIpForDisplay(resolvedIp) : null,
    countryCode: entry.countryCode,
    countryNameEn: entry.countryNameEn,
    city: entry.city,
    language: entry.language,
    source: entry.source,
  });
});

const uploadsDir = path.resolve(__dirname, 'public', 'assets', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/assets/uploads', express.static(uploadsDir));

const uploadImageSchema = z.object({
  dataUrl: z.string().min(30).max(3_200_000),
});

function hasValidImageMagicBytes(buf: Buffer, ext: 'png' | 'jpg' | 'webp'): boolean {
  if (buf.length < 12) return false;
  if (ext === 'png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (ext === 'jpg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  // WEBP: "RIFF" .... "WEBP"
  return (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  );
}

app.post(
  '/api/admin/upload-image',
  rateLimit(30, 60_000),
  express.json({ limit: '4mb' }),
  async (req, res) => {
    if (!firebaseProjectId) {
      return res.status(503).json({ error: 'Firebase project not configured' });
    }
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    if (!token) {
      return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
    }
    try {
      const decoded = await getAuth().verifyIdToken(token);
      if (!decoded.email_verified) {
        return res.status(403).json({ error: 'حساب غير مفعل.' });
      }
    } catch {
      return res.status(401).json({ error: 'جلسة الدخول غير صالحة.' });
    }

    const parsed = uploadImageSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'ملف الصورة غير صالح أو كبير جداً.' });
    }

    const match = parsed.data.dataUrl.match(
      /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/
    );
    if (!match) {
      return res.status(400).json({ error: 'يُسمح فقط بصور PNG أو JPG أو WebP.' });
    }

    const rawMimeExt = match[1];
    const ext: 'png' | 'jpg' | 'webp' =
      rawMimeExt === 'jpeg' || rawMimeExt === 'jpg'
        ? 'jpg'
        : rawMimeExt === 'webp'
          ? 'webp'
          : 'png';
    const buffer = Buffer.from(match[2], 'base64');

    if (buffer.length === 0 || buffer.length > 2 * 1024 * 1024) {
      return res.status(400).json({ error: 'حجم الصورة يتجاوز الحد الأقصى (2 ميجابايت).' });
    }
    if (!hasValidImageMagicBytes(buffer, ext)) {
      return res.status(400).json({ error: 'محتوى الصورة غير مطابق لصيغتها.' });
    }

    const filename = `prod_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const dest = path.join(uploadsDir, filename);
    fs.writeFileSync(dest, buffer);

    return res.json({ url: `/assets/uploads/${filename}` });
  }
);

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32Buffer(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

const EXCLUDED_EXPORT_DIRS = new Set([
  'node_modules',
  'dist',
  '.git',
  '.aistudio',
  '.vscode',
]);

function collectExportFiles(rootDir: string): Array<{ relPath: string; fullPath: string }> {
  const results: Array<{ relPath: string; fullPath: string }> = [];
  const baseWithSep = rootDir.endsWith(path.sep) ? rootDir : `${rootDir}${path.sep}`;

  function walk(dir: string) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue;
      if (EXCLUDED_EXPORT_DIRS.has(entry.name)) continue;
      if (entry.name === '.env' || entry.name.startsWith('.env.local') || (entry.name.startsWith('.env.') && entry.name !== '.env.example')) {
        continue;
      }
      if (entry.name.endsWith('.zip')) continue;

      const fullPath = path.resolve(dir, entry.name);
      if (!fullPath.startsWith(baseWithSep)) continue;

      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        const relPath = path.relative(rootDir, fullPath).split(path.sep).join('/');
        results.push({ relPath, fullPath });
      }
    }
  }

  walk(rootDir);
  return results;
}

function buildProjectZipBuffer(rootDir: string): Buffer {
  const files = collectExportFiles(rootDir);
  const localChunks: Buffer[] = [];
  const centralChunks: Buffer[] = [];
  let offset = 0;

  for (const file of files) {
    const raw = fs.readFileSync(file.fullPath);
    const compressed = zlib.deflateRawSync(raw, { level: 6 });
    const crc = crc32Buffer(raw);
    const nameBuf = Buffer.from(file.relPath, 'utf8');

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(8, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0x5421, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(raw.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0x5421, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(raw.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    localChunks.push(localHeader, nameBuf, compressed);
    centralChunks.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressed.length;
  }

  const centralSize = centralChunks.reduce((s, b) => s + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localChunks, ...centralChunks, eocd]);
}

app.get('/api/admin/export-project', rateLimit(5, 60_000), async (req, res) => {
  if (!firebaseProjectId) {
    return res.status(503).json({ error: 'Firebase project not configured' });
  }
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  if (!token) {
    return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
  }
  try {
    const decoded = await getAuth().verifyIdToken(token);
    if (!decoded.email_verified || decoded.email !== 'kosaiabdallh2000@gmail.com') {
      return res.status(403).json({ error: 'هذا الإجراء مقتصر على المالك الأساسي فقط.' });
    }
  } catch {
    return res.status(401).json({ error: 'جلسة الدخول غير صالحة.' });
  }

  try {
    const zipBuffer = buildProjectZipBuffer(__dirname);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="eileen-store-project.zip"');
    res.setHeader('Cache-Control', 'no-store');
    return res.send(zipBuffer);
  } catch {
    return res.status(500).json({ error: 'تعذر إنشاء الملف المضغوط.' });
  }
});

app.post('/api/auth/verify', rateLimit(30, 60_000), async (req, res) => {
  if (!firebaseProjectId) {
    return res.status(503).json({ error: 'Firebase project not configured' });
  }
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  if (!token) {
    return res.status(401).json({ error: 'Missing bearer token' });
  }
  try {
    const decoded = await getAuth().verifyIdToken(token);
    return res.json({
      uid: decoded.uid,
      email: decoded.email || null,
      emailVerified: Boolean(decoded.email_verified),
    });
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
});

const notifySchema = z.object({
  orderNumber: z.string().min(4).max(40),
  customerEmail: z.string().email().optional().or(z.literal('')),
  customerName: z.string().min(2).max(100),
  grandTotalUsd: z.number().positive(),
  estimatedTotalIls: z.number().positive(),
  zoneNameAr: z.string().min(2).max(100),
});

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

app.post('/api/orders/notify', rateLimit(20, 60_000), async (req, res) => {
  const parsed = notifySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'بيانات الإشعار غير صالحة' });
  }
  const data = parsed.data;
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey && data.customerEmail) {
    try {
      const safeOrderNumber = escapeHtml(data.orderNumber);
      const safeName = escapeHtml(data.customerName);
      const safeZone = escapeHtml(data.zoneNameAr);
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || 'Eileen Store <alinsh@alinsh.net>',
          to: [data.customerEmail],
          subject: `تأكيد طلبك #${data.orderNumber} — متجر إيلين`,
          html: `<div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.7;color:#15111E">
            <h2 style="color:#5B148C">شكراً لطلبك من متجر إيلين | Eileen</h2>
            <p>مرحباً ${safeName}، تم استلام طلبك رقم <strong>${safeOrderNumber}</strong> بنجاح.</p>
            <p>منطقة التوصيل: <strong>${safeZone}</strong></p>
            <p>الإجمالي: <strong>$${data.grandTotalUsd.toFixed(2)}</strong> (≈ ${data.estimatedTotalIls.toFixed(0)} ₪ — بانتظار التحقق من التحويل)</p>
            <p>للاستفسار: alinsh@alinsh.net | +30 694 695 3109</p>
          </div>`,
        }),
      });
      return res.json({ queued: true, provider: 'resend' });
    } catch {
      return res.json({ queued: false, provider: 'fallback' });
    }
  }
  return res.json({ queued: true, provider: 'in_app_outbox' });
});

app.get('/sitemap.xml', (_req, res) => {
  const baseUrl = process.env.APP_URL || 'http://localhost:3000';
  const routes = ['/', '/products', '/categories', '/track-order', '/about', '/policies/shipping', '/contact'];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${escapeHtml(baseUrl)}${r}</loc></url>`).join('\n')}
</urlset>`;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.send(xml);
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      let html = fs.readFileSync(indexPath, 'utf-8');
      if (req.path.startsWith('/product/')) {
        const slug = decodeURIComponent(req.path.replace('/product/', '').split('/')[0] || '');
        if (slug) {
          html = html.replace(
            '<title>متجر إيلين | Eileen Store</title>',
            `<title>${escapeHtml(slug)} — متجر إيلين | Eileen Store</title>`
          );
        }
      }
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Eileen Store server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
