interface SendEmailArgs {
  to: string;
  position: number;
}

export async function sendWaitlistConfirmation({ to, position }: SendEmailArgs): Promise<void> {
  const apiKey = import.meta.env.BREVO_API_KEY;
  const senderEmail = import.meta.env.BREVO_SENDER_EMAIL;
  const senderName = import.meta.env.BREVO_SENDER_NAME || 'llmnerrds';

  if (!apiKey || !senderEmail) {
    throw new Error('Missing BREVO_API_KEY or BREVO_SENDER_EMAIL');
  }

  const isEarlyBird = position <= 50;
  const subject = isEarlyBird
    ? `You are #${position} on the llmnerrds waitlist. Discount locked.`
    : `You are on the llmnerrds waitlist`;

  const html = buildEmailHtml({ position, isEarlyBird });

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { email: senderEmail, name: senderName },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Brevo send failed (${res.status}): ${body}`);
  }
}

function buildEmailHtml({ position, isEarlyBird }: { position: number; isEarlyBird: boolean }): string {
  const earlyBirdBlock = isEarlyBird
    ? `<p style="margin:16px 0;color:#111;">You are <strong>#${position}</strong> on the list, which means you qualify for our early-bird discount code when the configurator opens. <strong>10 of the first 50 orders will also win a free custom shirt</strong>, so place your order quickly when it drops.</p>`
    : `<p style="margin:16px 0;color:#111;">You are <strong>#${position}</strong> on the list. We will let you know the moment the configurator opens so you can stack your own combination of thinking verbs.</p>`;

  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#F4EFE6;font-family:ui-sans-serif,system-ui,sans-serif;color:#111;">
    <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #111;border-radius:12px;padding:32px;">
      <h1 style="margin:0 0 8px;font-size:22px;color:#E85A2A;">You are in.</h1>
      <p style="margin:0 0 16px;color:#111;">Thanks for joining the llmnerrds waitlist.</p>
      ${earlyBirdBlock}
      <p style="margin:16px 0;color:#444;font-size:14px;">Pick 1 to 5 Claude Code loading verbs. Stack them on a tee. Billions of possible combinations, one of one for you.</p>
      <p style="margin:24px 0 0;color:#555;font-size:13px;">llmnerrds</p>
    </div>
  </body>
</html>`;
}
