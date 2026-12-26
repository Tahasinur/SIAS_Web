export class EmailNotConfiguredError extends Error {
  constructor() {
    super('RESEND_API_KEY and EMAIL_FROM are not set');
    this.name = 'EmailNotConfiguredError';
  }
}

export async function sendEmail({ to, subject, text }) {
  const { RESEND_API_KEY, EMAIL_FROM, NODE_ENV } = process.env;
  if (!RESEND_API_KEY || !EMAIL_FROM) {
    if (NODE_ENV === 'production') throw new EmailNotConfiguredError();
    console.log(`\n[dev email] to: ${to}\nsubject: ${subject}\n${text}\n`);
    return;
  }
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: EMAIL_FROM, to: [to], subject, text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Email provider responded ${response.status}`);
}

/** For messages that follow a saved change: a mail failure must not undo or hide the change. */
export async function notify(message) {
  try {
    await sendEmail(message);
    return true;
  } catch (error) {
    console.error('Notification email failed:', error.message);
    return false;
  }
}
