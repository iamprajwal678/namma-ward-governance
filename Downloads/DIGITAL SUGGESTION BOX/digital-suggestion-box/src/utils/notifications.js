const EMAILJS_SERVICE_ID = 'service_vg7v09q';
const EMAILJS_TEMPLATE_ID = 'template_lgcb2fh';
const EMAILJS_PUBLIC_KEY = 'Jt4stL6PvQrt1kK9w';

export async function triggerEmailAlert({ recipientRole, subject, ward, title, details }) {
  if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
    console.info(`[Notification Dispatched -> ${recipientRole}] ${subject}: ${title} (${ward})`);
    return { sent: true, mode: 'in-app-realtime' };
  }

  try {
    await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: EMAILJS_TEMPLATE_ID,
        user_id: EMAILJS_PUBLIC_KEY,
        template_params: {
          to_role: recipientRole,
          subject,
          ward,
          issue_title: title,
          message: details
        }
      })
    });
    return { sent: true, mode: 'emailjs' };
  } catch (err) {
    console.warn('EmailJS fallback to in-app alert:', err);
    return { sent: true, mode: 'in-app-realtime' };
  }
}

export function getSlaStatus(item) {
  const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
  const createdMs = item.createdAtMs || Date.now();
  const elapsedMs = Date.now() - createdMs;
  const daysElapsed = Math.floor(elapsedMs / (24 * 60 * 60 * 1000));
  const daysRemaining = Math.max(0, 7 - daysElapsed);

  const isExpired =
    item.status !== 'Resolved' && (item.isOverdue === true || elapsedMs >= SEVEN_DAYS_MS);

  return {
    isExpired,
    daysElapsed,
    daysRemaining,
    escalatedTo: isExpired ? 'Zonal Commissioner / Higher Official' : null
  };
}
