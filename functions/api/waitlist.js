// Cloudflare Pages Function for the Fashion House marketing site.
// POST /api/waitlist  { email }  ->  stores the email in the WAITLIST KV namespace.
//
// Setup (once, in the Cloudflare dashboard):
//   Workers & Pages -> KV -> Create namespace "fashion-house-waitlist"
//   Pages project "fashion-house-marketing" -> Settings -> Bindings -> Add
//     KV namespace, variable name WAITLIST, the namespace above. Redeploy.
//
// Each signup is one key: "email:<address>" -> { at, ua? }. View or export them
// in the dashboard under KV -> fashion-house-waitlist.

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

const EMAIL = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,190}\.[^\s@<>"]{2,24}$/;

export async function onRequestPost({ request, env }) {
  if (!env.WAITLIST) return json({ error: 'The list is not open yet. Please try again later.' }, 503);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'Send the form again.' }, 400); }

  // Bots fill the hidden field; pretend it worked.
  if (body && typeof body.company === 'string' && body.company.trim()) return json({ ok: true });

  const email = String(body?.email ?? '').trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return json({ error: 'That email address looks incomplete.' }, 400);

  // A light per-address throttle: 10 signups per IP per hour.
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const rateKey = `rate:${ip}`;
  const count = Number((await env.WAITLIST.get(rateKey)) || 0);
  if (count >= 10) return json({ error: 'Too many tries. Please wait a little and try again.' }, 429);
  await env.WAITLIST.put(rateKey, String(count + 1), { expirationTtl: 3600 });

  const key = `email:${email}`;
  if (await env.WAITLIST.get(key)) return json({ ok: true, already: true });
  await env.WAITLIST.put(key, JSON.stringify({ at: new Date().toISOString() }));
  return json({ ok: true });
}

export function onRequest() {
  return json({ error: 'POST only.' }, 405);
}
