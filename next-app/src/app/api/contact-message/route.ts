import { NextResponse } from 'next/server';
import { LEAD_NOTIFICATION_EMAIL } from '@/lib/lead-notification';
import { createServiceClient } from '@/lib/supabase/service';
import { createAdminNotification } from '@/lib/admin-notify';
import { PRODUCT_IMAGES_BUCKET } from '@/lib/product-image-storage';
import { encodeLeadPhoto } from '@/lib/lead-photo-encode';
import { LEAD_PHOTO_MAX } from '@/lib/lead-photo-limits';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { normalizePhoneNumber, phoneErrorMessage } from '@/lib/phone';
import {
  formatLocation,
  inquiryPreferenceLines,
  inquirySubjectSuffix,
  parseLocationArea,
  parseLocationDetail,
  parsePreferredContact,
  preferredContactEmailErrorMessage,
  preferredContactLabel,
  preferredContactNeedsEmail,
  type LocationArea,
  type PreferredContact,
} from '@/lib/inquiry-fields';
import {
  adClickLines,
  adClickSubjectSuffix,
  adClickSummary,
  parseAdClickIds,
  type AdClickIds,
} from '@/lib/ads-tracking';
import {
  appointmentInvalidMessage,
  appointmentIssue,
  formatAppointment,
  parseAppointmentRequest,
  showroomTodayIso,
  type AppointmentRequest,
} from '@/lib/appointment-request';
import { getStoreHours } from '@/lib/store-hours';
import { getServerClosures } from '@/lib/store-closures-server';
import { appointmentHoursOn } from '@/lib/store-closures';

export const runtime = 'nodejs';

// The owner's copy goes to the shared lead inbox (info@, 2026-11-16 — was a typed-in Gmail address).
const OWNER_EMAIL = LEAD_NOTIFICATION_EMAIL;
// Resend's verified sending domain is naplesestatejewelry.com (migrated 2026-08-05).
const FROM = 'Naples Estate Jewelry <noreply@naplesestatejewelry.com>';

const MAX_NAME = 200;
const MAX_EMAIL = 320;
const MAX_PHONE = 60;
const MAX_MESSAGE = 5000;
const MAX_FILES = LEAD_PHOTO_MAX; // was 6 — silently dropped photos 7+ (2026-09-20)
const MAX_BYTES = 15 * 1024 * 1024; // 15 MB per photo

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

interface MessagePreferences {
  locationArea: LocationArea | null;
  locationDetail: string | null;
  preferredContact: PreferredContact | null;
}

/** "Request an appointment" ticked (2026-10-29). `issue` = why it no longer fits the hours. */
interface AppointmentAsk {
  request: AppointmentRequest;
  issue: string | null;
}

function appointmentLines(appt: AppointmentAsk): string[] {
  return [
    `Appointment requested: ${formatAppointment(appt.request, false, 'long')} (not confirmed — call or text to confirm)`,
    ...(appt.issue ? [`Note: ${appt.issue}.`] : []),
  ];
}

/** Best-effort owner notification email. Returns true if an email was sent. */
async function sendOwnerEmail(
  name: string,
  email: string,
  phone: string,
  message: string,
  imageUrls: string[],
  prefs: MessagePreferences,
  adClick: AdClickIds,
  appt: AppointmentAsk | null,
): Promise<boolean> {
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) return false;
  try {
    const { Resend } = await import('resend');
    const resend = new Resend(resendKey);
    const photoHtml = imageUrls.length
      ? `<p><strong>Photos (${imageUrls.length}):</strong></p>` +
        imageUrls.map((u) => `<p><a href="${esc(u)}">${esc(u)}</a></p>`).join('')
      : '';
    const sender = name || phone;
    const location = formatLocation(prefs.locationArea, prefs.locationDetail);
    const prefHtml =
      (location ? `<p><strong>Location:</strong> ${esc(location)}</p>` : '') +
      (prefs.preferredContact
        ? `<p><strong>Preferred contact:</strong> ${esc(preferredContactLabel(prefs.preferredContact, false))}</p>`
        : '');
    // The Google Ads click the sender arrived with, when there was one.
    const source = adClickSummary(adClick);
    const sourceHtml = source ? `<p><strong>Source:</strong> ${esc(source)}</p>` : '';
    // The appointment leads the email — it is the thing to act on.
    const apptHtml = appt
      ? `<p style="background:#fbf5e7;border-left:4px solid #b5890c;padding:8px 12px">📅 <strong>Appointment requested: ${esc(formatAppointment(appt.request, false, 'long'))}</strong><br><small>Not confirmed — call or text to confirm.</small>${appt.issue ? `<br><strong>Note:</strong> ${esc(appt.issue)}.` : ''}</p>`
      : '';
    const subjectLead = appt
      ? `📅 Appointment request — ${formatAppointment(appt.request, false)} — ${sender}`
      : `New website message from ${sender}`;
    const emailOpts: Parameters<InstanceType<typeof Resend>['emails']['send']>[0] = {
      from: FROM,
      to: OWNER_EMAIL,
      subject: `${subjectLead}${inquirySubjectSuffix(prefs.locationArea, prefs.locationDetail, prefs.preferredContact)}${adClickSubjectSuffix(adClick)}`,
      html: `${apptHtml}
             <p><strong>Name:</strong> ${name ? esc(name) : 'Not provided'}</p>
             <p><strong>Email:</strong> ${email ? esc(email) : 'Not provided'}</p>
             <p><strong>Phone:</strong> ${esc(phone)}</p>
             ${prefHtml}
             <p><strong>Message:</strong></p>
             <p>${message ? esc(message).replace(/\n/g, '<br>') : '(none)'}</p>
             ${photoHtml}
             ${sourceHtml}`,
    };
    if (email) emailOpts.replyTo = email;
    await resend.emails.send(emailOpts);
    return true;
  } catch (emailErr) {
    console.error('Contact message email error:', emailErr);
    return false;
  }
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!(await checkRateLimit(`contact-message:${ip}`, 5, 3600))) {
    return NextResponse.json({ error: 'Too many requests. Please try again in a bit.' }, { status: 429 });
  }

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: 'Invalid body' }, { status: 400 });

  // Honeypot — silently accept and drop obvious bots.
  if (String(form.get('bot-field') ?? '').trim()) return NextResponse.json({ success: true });

  const name = String(form.get('name') ?? '').trim().slice(0, MAX_NAME);
  const email = String(form.get('email') ?? '').trim().slice(0, MAX_EMAIL);
  const phone = String(form.get('phone') ?? '').trim().slice(0, MAX_PHONE);
  const message = String(form.get('message') ?? '').trim().slice(0, MAX_MESSAGE);

  // Ticked appointment box: the day and time ARE the message, so the text is
  // optional. A ticked box without a usable day/time is a visible 400.
  const appointment = parseAppointmentRequest((field) => form.get(field));
  if (appointment === 'invalid') {
    return NextResponse.json({ error: appointmentInvalidMessage(false) }, { status: 400 });
  }
  if (!phone || (!message && !appointment)) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }
  // Was a local "10 to 15 digits" count, duplicated in MessageUsForm. Both now
  // defer to lib/phone.ts, so one rule covers every surface and the stored value
  // is canonical. Note this is a VISIBLE 400 — never fold a bad phone into the
  // silent honeypot drop above, which would make a real person's message vanish.
  const normalizedPhone = normalizePhoneNumber(phone);
  if (!normalizedPhone) {
    return NextResponse.json({ error: phoneErrorMessage(false) }, { status: 400 });
  }
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }
  // Location + preferred contact (2026-09-08): required on the form, lenient
  // here on absence, strict on values; "Email" without an address is a 400.
  const locationArea = parseLocationArea(form.get('location_area'));
  const prefs: MessagePreferences = {
    locationArea,
    locationDetail: parseLocationDetail(form.get('location_detail'), locationArea),
    preferredContact: parsePreferredContact(form.get('preferred_contact')),
  };
  if (preferredContactNeedsEmail(prefs.preferredContact, email)) {
    return NextResponse.json({ error: preferredContactEmailErrorMessage(false) }, { status: 400 });
  }
  // The Google Ads click the sender arrived with, if any. This route has no
  // table row of its own, so the click rides in the message-center body and
  // the owner's email (validated; anything that is not a click ID is dropped).
  const adClick = parseAdClickIds((param) => form.get(param));
  // Never refused for not fitting the hours (they may have changed since the
  // page loaded) — the owner sees the note and sorts it out on the call.
  let appt: AppointmentAsk | null = null;
  if (appointment) {
    const [schedule, closures] = await Promise.all([getStoreHours(), getServerClosures()]);
    appt = { request: appointment, issue: appointmentIssue(appointment, showroomTodayIso(), schedule, (iso) => appointmentHoursOn(iso, schedule, closures)) };
  }

  // Service-role client: required to upload photos (Storage RLS) and to write the
  // admin_notifications row (admin-only RLS). Runs server-side so the key is never
  // exposed to the browser.
  let service: ReturnType<typeof createServiceClient> | null = null;
  try {
    service = createServiceClient();
  } catch {
    service = null;
  }

  // Collect and upload any attached photos to the messages/ prefix.
  const files: File[] = [];
  for (const [, value] of form.entries()) {
    if (value instanceof File && value.size > 0) files.push(value);
  }
  const accepted = files
    .filter((f) => f.type.startsWith('image/') && f.size <= MAX_BYTES)
    .slice(0, MAX_FILES);

  const imageUrls: string[] = [];
  if (service && accepted.length) {
    const bucket = service.storage.from(PRODUCT_IMAGES_BUCKET);
    for (const file of accepted) {
      try {
        // Re-encoded to WebP (original bytes kept if sharp cannot read them).
        const photo = await encodeLeadPhoto(file);
        const path = `messages/${crypto.randomUUID()}.${photo.extension}`;
        const { error: upErr } = await bucket.upload(path, photo.buffer, {
          contentType: photo.contentType,
          cacheControl: '31536000',
          upsert: false,
        });
        if (!upErr) {
          const { data } = bucket.getPublicUrl(path);
          if (data?.publicUrl) imageUrls.push(data.publicUrl);
        }
      } catch (uploadErr) {
        console.error('Contact message photo upload error:', uploadErr);
      }
    }
  }

  // Canonical form, so the owner reads the same shape on every message. Phone
  // is required and validated above, so the empty branch this used to have was
  // unreachable.
  const notificationBody = [
    ...(appt ? [...appointmentLines(appt), ''] : []),
    ...(message ? [message, ''] : []),
    `Phone: ${normalizedPhone}`,
    ...inquiryPreferenceLines(prefs.locationArea, prefs.locationDetail, prefs.preferredContact),
    ...adClickLines(adClick),
  ].join('\n');

  // Insert into the admin message center.
  const sender = name || normalizedPhone;
  const savedToMessages = service
    ? await createAdminNotification(service, {
        type: 'message',
        title: appt
          ? `Appointment request from ${sender} — ${formatAppointment(appt.request, false)}`
          : `Message from ${sender}`,
        body: notificationBody,
        customerName: name || null,
        customerEmail: email || null,
        imageUrls,
      })
    : false;

  // Best-effort email backup so the message reaches the owner even if the message
  // center write is unavailable (e.g. service role not configured).
  const emailed = await sendOwnerEmail(name, email, normalizedPhone, message, imageUrls, prefs, adClick, appt);

  if (!savedToMessages && !emailed) {
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
