import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const PRODUCTION_HOSTNAME = (process.env.PRODUCTION_HOSTNAME || 'apartments.mesthanefs.gr').trim();

const ALLOWED_SLUGS = ['mytilinaios', 'eleni', 'kalokairaki'] as const;
const IMAGE_EXTENSIONS = new Set(['.webp', '.jpg', '.jpeg', '.png']);

const ALLOWED_LANGUAGES = new Set(['en', 'el', 'ru', 'sr', 'mk']);

const PROPERTY_CATALOG: Record<
  string,
  { title: string; spitogatosId: string; location: string; maxGuests: number }
> = {
  mytilinaios: {
    title: "Seagull's Retreat 1",
    spitogatosId: '17880508',
    location: 'Hanioti (Pallini), Halkidiki',
    maxGuests: 5,
  },
  eleni: {
    title: "Seagull's Retreat 2",
    spitogatosId: '15931138',
    location: 'Hanioti (Pallini), Halkidiki',
    maxGuests: 4,
  },
  kalokairaki: {
    title: 'Villa Kalokairaki',
    spitogatosId: '15820336',
    location: 'Hanioti (Pallini), Halkidiki',
    maxGuests: 6,
  },
};

// In-memory per-IP rate limiter: max 5 inquiry submissions per 15 minutes
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_MAX_BUCKETS = 2000;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const recent = (rateBuckets.get(ip) ?? []).filter((ts) => ts > cutoff);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateBuckets.set(ip, recent);
    return true;
  }

  recent.push(now);
  rateBuckets.set(ip, recent);

  // Bounded memory cleanup: prune expired buckets, then evict oldest entries if still over cap
  if (rateBuckets.size > RATE_LIMIT_MAX_BUCKETS) {
    for (const [key, timestamps] of rateBuckets.entries()) {
      const alive = timestamps.filter((ts) => ts > cutoff);
      if (alive.length === 0) {
        rateBuckets.delete(key);
      } else {
        rateBuckets.set(key, alive);
      }
    }
    while (rateBuckets.size > RATE_LIMIT_MAX_BUCKETS) {
      const oldestKey = rateBuckets.keys().next().value;
      if (oldestKey === undefined) break;
      rateBuckets.delete(oldestKey);
    }
  }

  return false;
}

function getClientIp(req: Request): string {
  // Rely on Express req.ip (with trust proxy: 1) rather than raw client-controlled X-Forwarded-For
  const ip = (req.ip || req.socket.remoteAddress || 'unknown').trim();
  return ip.startsWith('::ffff:') ? ip.slice(7) : ip;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripControlChars(input: string, allowNewlines = false): string {
  if (allowNewlines) {
    return input.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '');
  }
  return input.replace(/[\x00-\x1f\x7f]/g, ' ').replace(/\s+/g, ' ').trim();
}

function stripHeaderBreaks(input: string): string {
  return stripControlChars(input, false);
}

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (year < 2024 || year > 2035 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function isValidOptionalPhone(phone: string): boolean {
  if (!phone) return true;
  if (phone.length > 40) return false;
  if (!/^[+\d\s().-]+$/.test(phone)) return false;
  const digitCount = phone.replace(/\D/g, '').length;
  return digitCount >= 7 && digitCount <= 15;
}

async function verifyTurnstileToken(token: string, remoteIp: string): Promise<{ ok: boolean; error?: string }> {
  const secret = (process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY || '').trim();

  if (!secret) {
    if (IS_PRODUCTION) {
      console.error('[turnstile] CLOUDFLARE_TURNSTILE_SECRET_KEY is not set in production; rejecting request.');
      return { ok: false, error: 'Security verification is temporarily unavailable.' };
    }
    // Gracefully allow only in non-production preview/development environments
    return { ok: true };
  }

  if (!token || token.length > 2048) {
    return { ok: false, error: 'Security verification token is missing or invalid.' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
    });
    if (remoteIp && remoteIp !== 'unknown') {
      body.set('remoteip', remoteIp);
    }

    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      signal: controller.signal,
    });

    if (!response.ok) {
      return { ok: false, error: 'Unable to complete security verification.' };
    }

    const data = (await response.json()) as { success?: boolean };
    if (!data.success) {
      return { ok: false, error: 'Security verification failed. Please try again.' };
    }

    return { ok: true };
  } catch (err) {
    console.error('[turnstile] Verification error:', err instanceof Error ? err.message : String(err));
    return { ok: false, error: 'Security verification service timed out.' };
  } finally {
    clearTimeout(timeout);
  }
}

interface InquiryEmailData {
  propertyTitle: string;
  spitogatosId: string;
  propertyLocation: string;
  datesText: string;
  guests: string;
  fullName: string;
  email: string;
  phone: string;
  message: string;
  language: string;
}

function buildInquiryEmail(data: InquiryEmailData): { subject: string; html: string; text: string } {
  const safeHost = escapeHtml(PRODUCTION_HOSTNAME);
  const safePropertyTitle = escapeHtml(data.propertyTitle);
  const safeSpitogatosId = escapeHtml(data.spitogatosId);
  const safeLocation = escapeHtml(data.propertyLocation);
  const safeDates = escapeHtml(data.datesText);
  const safeGuests = escapeHtml(data.guests);
  const safeName = escapeHtml(data.fullName);
  const safeEmail = escapeHtml(data.email);
  const safePhone = data.phone ? escapeHtml(data.phone) : 'Not provided';
  const safeMessageHtml = escapeHtml(data.message).replace(/\r?\n/g, '<br />');
  const waDigits = data.phone.replace(/\D/g, '');
  const waLink = waDigits.length >= 7 && waDigits.length <= 15 ? `https://wa.me/${waDigits}` : '';

  const subject = stripHeaderBreaks(`[Apartments Inquiry] ${data.propertyTitle} — ${data.fullName}`).slice(0, 180);

  const text = [
    `New Property Inquiry • ${PRODUCTION_HOSTNAME}`,
    '========================================',
    `Property: ${data.propertyTitle} (#${data.spitogatosId})`,
    `Location: ${data.propertyLocation}`,
    `Requested Dates / Period: ${data.datesText}`,
    `Guests: ${data.guests}`,
    `Guest Name: ${data.fullName}`,
    `Email: ${data.email}`,
    `Phone / WhatsApp / Viber: ${data.phone || 'Not provided'}${waLink ? ` (${waLink})` : ''}`,
    `Form Language: ${data.language.toUpperCase()}`,
    '',
    'Message:',
    data.message,
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#F7F6F2;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#142536;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:640px;margin:0 auto;background-color:#FFFFFF;border:1px solid #DDD7CB;border-collapse:collapse;">
      <tr>
        <td style="background-color:#142536;padding:26px 32px;border-bottom:3px solid #C5B396;">
          <p style="margin:0 0 6px;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#C5B396;">
            New Property Inquiry &bull; ${safeHost}
          </p>
          <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:normal;color:#F7F6F2;">
            ${safePropertyTitle}
          </h1>
        </td>
      </tr>
      <tr>
        <td style="padding:28px 32px;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;font-size:14px;">
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #EAE5DC;color:#6C7884;width:190px;vertical-align:top;">Property &amp; Reference</td>
              <td style="padding:10px 0;border-bottom:1px solid #EAE5DC;color:#142536;font-weight:600;">${safePropertyTitle} <span style="font-weight:normal;color:#54664E;">(#${safeSpitogatosId})</span><br /><span style="font-weight:normal;font-size:12px;color:#6C7884;">${safeLocation}</span></td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #EAE5DC;color:#6C7884;vertical-align:top;">Requested Dates / Period</td>
              <td style="padding:10px 0;border-bottom:1px solid #EAE5DC;color:#142536;">${safeDates}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #EAE5DC;color:#6C7884;vertical-align:top;">Guests</td>
              <td style="padding:10px 0;border-bottom:1px solid #EAE5DC;color:#142536;">${safeGuests}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #EAE5DC;color:#6C7884;vertical-align:top;">Guest Name</td>
              <td style="padding:10px 0;border-bottom:1px solid #EAE5DC;color:#142536;font-weight:600;">${safeName}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #EAE5DC;color:#6C7884;vertical-align:top;">Email</td>
              <td style="padding:10px 0;border-bottom:1px solid #EAE5DC;">
                <a href="mailto:${safeEmail}" style="color:#142536;text-decoration:underline;">${safeEmail}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #EAE5DC;color:#6C7884;vertical-align:top;">Phone / WhatsApp / Viber</td>
              <td style="padding:10px 0;border-bottom:1px solid #EAE5DC;color:#142536;">
                ${safePhone}
                ${waLink ? `<br /><a href="${waLink}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:4px;font-size:12px;color:#54664E;text-decoration:underline;">Open WhatsApp Chat</a>` : ''}
              </td>
            </tr>
          </table>

          <div style="margin-top:24px;padding:18px 20px;background-color:#F7F6F2;border:1px solid #EAE5DC;">
            <p style="margin:0 0 8px;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#6C7884;">Message</p>
            <p style="margin:0;font-size:14px;line-height:1.65;color:#142536;">${safeMessageHtml}</p>
          </div>

          <p style="margin:20px 0 0;font-size:12px;color:#6C7884;">
            Replying directly to this email responds to ${safeName} (${safeEmail}).
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, html, text };
}

function getGalleryManifest(): Record<string, string[]> {
  const imagesRoot = path.resolve(process.cwd(), 'public/images');
  const galleries: Record<string, string[]> = {};

  for (const slug of ALLOWED_SLUGS) {
    const slugDir = path.resolve(imagesRoot, slug);
    if (!slugDir.startsWith(imagesRoot + path.sep) || !fs.existsSync(slugDir)) {
      galleries[slug] = [];
      continue;
    }

    try {
      const files = fs
        .readdirSync(slugDir, { withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => entry.name)
        .filter((name) => !name.startsWith('.') && IMAGE_EXTENSIONS.has(path.extname(name).toLowerCase()))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))
        .map((name) => `/images/${slug}/${encodeURIComponent(name)}`);
      galleries[slug] = files;
    } catch {
      galleries[slug] = [];
    }
  }

  return galleries;
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    if (IS_PRODUCTION) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
      res.setHeader(
        'Content-Security-Policy',
        [
          "default-src 'self'",
          "script-src 'self' https://challenges.cloudflare.com",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com",
          "img-src 'self' data: https:",
          "frame-src https://www.openstreetmap.org https://challenges.cloudflare.com",
          "connect-src 'self' https://challenges.cloudflare.com",
          "base-uri 'self'",
          "object-src 'none'",
          "form-action 'self'",
        ].join('; '),
      );
    }
    next();
  });

  app.use(express.json({ limit: '64kb' }));

  // Return clean JSON 400 on malformed JSON payloads instead of Express HTML error pages
  app.use((err: unknown, _req: Request, res: Response, next: express.NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
      res.status(400).json({ ok: false, error: 'Invalid request payload.' });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: PRODUCTION_HOSTNAME,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/gallery-manifest', (_req: Request, res: Response) => {
    res.json({
      galleries: getGalleryManifest(),
    });
  });

  app.post('/api/inquiry', async (req: Request, res: Response) => {
    try {
      if (!req.is('application/json')) {
        res.status(415).json({ ok: false, error: 'Unsupported content type.' });
        return;
      }

      const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};

      // 1. Hidden anti-bot honeypot field — silently accept without dispatching email
      const honeypot = typeof body.website === 'string' ? body.website.trim() : '';
      if (honeypot.length > 0) {
        res.status(200).json({ ok: true });
        return;
      }

      // 2. Per-IP rate limiting (5 submissions per 15 minutes)
      const clientIp = getClientIp(req);
      if (isRateLimited(clientIp)) {
        res.status(429).json({
          ok: false,
          code: 'RATE_LIMITED',
          error: 'Too many inquiries sent recently. Please wait 15 minutes and try again.',
        });
        return;
      }

      // 3. Field validation & sanitization
      const propertyId = typeof body.propertyId === 'string' ? body.propertyId.trim() : '';
      const property = PROPERTY_CATALOG[propertyId];
      if (!property) {
        res.status(400).json({ ok: false, error: 'Please select a valid residence.' });
        return;
      }

      const fullName = typeof body.fullName === 'string' ? stripControlChars(body.fullName, false) : '';
      const email = typeof body.email === 'string' ? body.email.trim() : '';
      const phone = typeof body.phone === 'string' ? stripControlChars(body.phone, false) : '';
      const message = typeof body.message === 'string' ? stripControlChars(body.message, true).trim() : '';
      const checkIn = typeof body.checkIn === 'string' ? body.checkIn.trim() : '';
      const checkOut = typeof body.checkOut === 'string' ? body.checkOut.trim() : '';
      const rawGuests = typeof body.guests === 'string' || typeof body.guests === 'number' ? String(body.guests).trim() : '2';
      const rawLang = typeof body.language === 'string' ? body.language.trim().toLowerCase() : 'en';
      const language = ALLOWED_LANGUAGES.has(rawLang) ? rawLang : 'en';
      const turnstileToken = typeof body.turnstileToken === 'string' ? body.turnstileToken.trim() : '';

      if (fullName.length < 2 || fullName.length > 120) {
        res.status(400).json({ ok: false, error: 'Please provide your full name (2–120 characters).' });
        return;
      }
      if (email.length > 180 || /[\x00-\x1f\x7f\s]/.test(email) || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        res.status(400).json({ ok: false, error: 'Please provide a valid email address.' });
        return;
      }
      if (!isValidOptionalPhone(phone)) {
        res.status(400).json({ ok: false, error: 'Please provide a valid phone, WhatsApp, or Viber number.' });
        return;
      }
      if (message.length < 10 || message.length > 2500) {
        res.status(400).json({ ok: false, error: 'Please enter a message between 10 and 2,500 characters.' });
        return;
      }
      if ((checkIn && !isValidIsoDate(checkIn)) || (checkOut && !isValidIsoDate(checkOut))) {
        res.status(400).json({ ok: false, error: 'Invalid date format provided.' });
        return;
      }
      if (checkIn && checkOut && checkOut <= checkIn) {
        res.status(400).json({ ok: false, error: 'Check-out date must be after check-in date.' });
        return;
      }

      const parsedGuests = Number(rawGuests);
      if (!Number.isInteger(parsedGuests) || parsedGuests < 1 || parsedGuests > property.maxGuests) {
        res.status(400).json({
          ok: false,
          error: `Please select between 1 and ${property.maxGuests} guests for this residence.`,
        });
        return;
      }
      const safeGuests = String(parsedGuests);

      // 4. Cloudflare Turnstile server-side verification
      const turnstileResult = await verifyTurnstileToken(turnstileToken, clientIp);
      if (!turnstileResult.ok) {
        res.status(403).json({
          ok: false,
          code: 'TURNSTILE_FAILED',
          error: turnstileResult.error || 'Security verification failed.',
        });
        return;
      }

      // 5. Build HTML + plain-text email
      const datesText =
        checkIn && checkOut
          ? `${checkIn} to ${checkOut}`
          : checkIn
            ? `From ${checkIn}`
            : checkOut
              ? `Until ${checkOut}`
              : 'Flexible / see message';

      const { subject, html, text } = buildInquiryEmail({
        propertyTitle: property.title,
        spitogatosId: property.spitogatosId,
        propertyLocation: property.location,
        datesText,
        guests: safeGuests,
        fullName,
        email,
        phone,
        message,
        language,
      });

      const smtpHost = (process.env.SMTP_HOST || '').trim();
      const smtpPort = Number(process.env.SMTP_PORT) || 587;
      const smtpSecure = String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || smtpPort === 465;
      const smtpUser = (process.env.SMTP_USER || '').trim();
      const smtpPass = process.env.SMTP_PASS || '';
      const smtpFrom = stripHeaderBreaks(process.env.SMTP_FROM || smtpUser || `noreply@${PRODUCTION_HOSTNAME}`);
      const notificationEmail = stripHeaderBreaks(process.env.NOTIFICATION_EMAIL || '');

      if (!smtpHost || !notificationEmail) {
        if (!IS_PRODUCTION) {
          console.info(`[inquiry-preview] SMTP not configured. Inquiry validated for residence "${propertyId}".`);
          res.status(200).json({ ok: true, previewMode: true });
          return;
        }
        console.error('[inquiry] Missing required SMTP_HOST or NOTIFICATION_EMAIL environment variables.');
        res.status(503).json({
          ok: false,
          error: 'Email delivery is temporarily unavailable. Please try again later.',
        });
        return;
      }

      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        auth: smtpUser ? { user: smtpUser, pass: smtpPass } : undefined,
        tls: { minVersion: 'TLSv1.2' },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
      });

      await transporter.sendMail({
        from: smtpFrom,
        to: notificationEmail,
        replyTo: stripHeaderBreaks(email),
        subject,
        text,
        html,
      });

      res.status(200).json({ ok: true });
    } catch (err) {
      console.error('[inquiry] Unexpected error:', err instanceof Error ? err.message : String(err));
      res.status(502).json({
        ok: false,
        error: 'We could not deliver your inquiry right now. Please try again shortly.',
      });
    }
  });

  // Always return JSON 404 for unknown API endpoints instead of falling through to SPA HTML
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ ok: false, error: 'Endpoint not found.' });
  });

  // Always serve public/images cleanly for both dev & prod
  app.use(
    '/images',
    express.static(path.resolve(process.cwd(), 'public/images'), {
      maxAge: IS_PRODUCTION ? '7d' : 0,
      dotfiles: 'ignore',
      index: false,
    }),
  );

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath, { maxAge: '1d', dotfiles: 'ignore' }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[server] ${PRODUCTION_HOSTNAME} listening on http://localhost:${PORT} (${IS_PRODUCTION ? 'production' : 'development'})`);
  });
  server.requestTimeout = 30000;
  server.headersTimeout = 35000;
}

createApp().catch((err) => {
  console.error('[server] Fatal startup error:', err);
  process.exit(1);
});
