import emailjs from '@emailjs/browser';

const EMAILJS_SERVICE_ID = 'service_xxxxxxx';   // 1. Paste your new Service ID
const EMAILJS_TEMPLATE_ID = 'template_xxxxxxx'; // 2. Paste your new Template ID
const EMAILJS_PUBLIC_KEY = 'xxxxxxxxxxxxxxx';   // 3. Paste your Public Key

// Fallback inbox if a ward hasn't registered a custom official email yet
export const DEFAULT_ADMIN_EMAIL = 'your-demo-inbox@gmail.com';

export async function triggerEmailAlert({
  toEmail,
  recipientRole,
  subject,
  ward,
  title,
  details
}) {
  const targetEmail = (toEmail || DEFAULT_ADMIN_EMAIL).trim();
  console.log(`[Namma Ward Email Dispatch] To: ${targetEmail} | Role: ${recipientRole}`);

  try {
    const res = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      {
        to_email: targetEmail,
        to_role: recipientRole,
        subject,
        ward,
        title,
        details
      },
      { publicKey: EMAILJS_PUBLIC_KEY }
    );
    console.log('EmailJS SUCCESS:', res.status, res.text);
    return { sent: true, status: res.status };
  } catch (err) {
    console.error('EmailJS FAILED:', err);
    alert(`Email Alert Error: ${err?.text || err?.message || 'Check EmailJS keys'}`);
    return { sent: false, error: err };
  }
}

export function getSlaStatus(item) {
  if (!item || item.status === 'Resolved') {
    return { isExpired: false, daysRemaining: 7 };
  }
  const createdMs = item.createdAtMs || Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const elapsedMs = Date.now() - createdMs;
  const remainingMs = sevenDaysMs - elapsedMs;
  const daysRemaining = Math.max(0, Math.ceil(remainingMs / (24 * 60 * 60 * 1000)));
  return {
    isExpired: Boolean(item.isOverdue) || remainingMs <= 0,
    daysRemaining
  };
}