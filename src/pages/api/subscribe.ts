import type { APIRoute } from 'astro';
import { getSupabase } from '~/lib/supabase';
import { sendWaitlistConfirmation } from '~/lib/brevo';

export const prerender = false;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  let payload: { email?: unknown };
  try {
    payload = await request.json();
  } catch {
    return json({ ok: false, error: 'Invalid JSON' }, 400);
  }

  const raw = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  if (!raw || raw.length > 254 || !EMAIL_RE.test(raw)) {
    return json({ ok: false, error: 'Please enter a valid email address.' }, 400);
  }

  const supabase = getSupabase();

  const { data: inserted, error: insertError } = await supabase
    .from('waitlist')
    .insert({ email: raw, ip: clientAddress ?? null })
    .select('id')
    .single();

  let isNew = true;
  if (insertError) {
    // Unique-violation code from Postgres
    if ((insertError as { code?: string }).code === '23505') {
      isNew = false;
    } else {
      console.error('[subscribe] insert error', insertError);
      return json({ ok: false, error: 'Something went wrong. Try again.' }, 500);
    }
  }

  // Compute position regardless (head-of-list semantics by created_at)
  const { count } = await supabase
    .from('waitlist')
    .select('*', { count: 'exact', head: true });
  const position = count ?? 0;

  if (isNew && inserted) {
    try {
      await sendWaitlistConfirmation({ to: raw, position });
    } catch (e) {
      // Email failure shouldn't block the signup
      console.error('[subscribe] email send failed', e);
    }
  }

  return json({
    ok: true,
    alreadySubscribed: !isNew,
    position,
    earlyBird: position <= 50,
  });
};
