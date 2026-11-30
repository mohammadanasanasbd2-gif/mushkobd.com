/* Order notifications — secrets শুধু সার্ভারের .env এ থাকে, কখনো ফ্রন্টএন্ডে যায় না।
 * Email: SMTP (কোনো বাইরের প্যাকেজ ছাড়া)।  WhatsApp: Meta WhatsApp Business Cloud API।
 * প্রতিটি চ্যানেলের ফল: { status: 'sent' | 'failed' | 'not_configured', error? } — কনফিগার না থাকলে কখনো "sent" বলে না। */
const net = require('net'), tls = require('tls'), crypto = require('crypto');
const clean1 = s => String(s ?? '').replace(/[\r\n]+/g, ' ').trim();                 // header injection ঠেকায়
const validAddr = a => /^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(a);

function orderText(o, money = '৳') {
  const c = o.customer, L = [`New order: ${o.id}`, `Date: ${o.createdAt}`, `Status: ${o.status}`, '', `Customer: ${c.name}`, `Phone: ${c.phone}`, `Email: ${c.email || '-'}`,
    `Address: ${c.address}${c.district ? ', ' + c.district : ''}${c.area ? ', ' + c.area : ''}`, `Notes: ${c.notes || '-'}`, '', 'Items:'];
  for (const i of o.items) L.push(`  - ${i.name.en} (${i.weight}) x ${i.qty} @ ${money}${i.unitPrice} = ${money}${i.total}`);
  L.push('', `Subtotal: ${money}${o.subtotal}`, `Delivery: ${o.delivery == null ? 'to be confirmed' : money + o.delivery}`, `TOTAL: ${money}${o.total}`, 'Payment: not paid (no online payment)');
  return L.join('\n');
}

// ---------- minimal SMTP client ----------
function smtpSend(cfg, to, subject, text) {
  return new Promise((resolve, reject) => {
    let sock, buf = '', waiting = null, done = false;
    const fail = e => { if (!done) { done = true; try { sock && sock.destroy(); } catch {} reject(e instanceof Error ? e : new Error(String(e))); } };
    const onData = d => { buf += d.toString('utf8'); let m; while ((m = buf.match(/^(?:\d{3}-.*\r?\n)*\d{3} .*\r?\n/))) { const block = m[0]; buf = buf.slice(block.length); if (waiting) { const w = waiting; waiting = null; w(block); } } };
    const read = () => new Promise(r => { waiting = r; });
    const cmd = async (line, ok) => { if (line !== null) sock.write(line + '\r\n'); const r = await read(); const code = +r.slice(0, 3); if (!ok.includes(code)) throw new Error('SMTP ' + r.trim().split('\n').pop().slice(0, 120)); return r; };
    const attach = s => { sock = s; s.setTimeout(10000, () => fail(new Error('SMTP timeout'))); s.on('data', onData); s.on('error', fail); };
    const run = async () => {
      await cmd(null, [220]); await cmd('EHLO mushkobd.local', [250]);
      if (cfg.tls === 'starttls') { await cmd('STARTTLS', [220]); sock.removeAllListeners('data'); const t = tls.connect({ socket: sock, servername: cfg.host }); await new Promise((r, j) => { t.once('secureConnect', r); t.once('error', j); }); buf = ''; attach(t); await cmd('EHLO mushkobd.local', [250]); }
      if (cfg.user) await cmd('AUTH PLAIN ' + Buffer.from(`\0${cfg.user}\0${cfg.pass}`).toString('base64'), [235]);
      const from = (cfg.from.match(/<([^>]+)>/) || [null, cfg.from])[1];
      await cmd(`MAIL FROM:<${from}>`, [250]); await cmd(`RCPT TO:<${to}>`, [250, 251]); await cmd('DATA', [354]);
      const body = Buffer.from(text, 'utf8').toString('base64').replace(/.{76}/g, '$&\r\n');
      const msg = [`From: ${cfg.from}`, `To: ${to}`, `Subject: =?UTF-8?B?${Buffer.from(subject).toString('base64')}?=`, `Date: ${new Date().toUTCString()}`, `Message-ID: <${crypto.randomBytes(8).toString('hex')}@mushkobd>`, 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: base64', '', body].join('\r\n');
      await cmd(msg + '\r\n.', [250]); sock.write('QUIT\r\n'); done = true; sock.end(); resolve();
    };
    const onConn = () => run().catch(fail);
    if (cfg.tls === 'implicit') attach(tls.connect({ host: cfg.host, port: cfg.port, servername: cfg.host }, onConn)); else attach(net.connect({ host: cfg.host, port: cfg.port }, onConn));
  });
}
async function sendEmail(o, contact) {
  const e = process.env, to = clean1(e.NOTIFY_EMAIL_TO || contact.email);
  if (!e.SMTP_HOST || !e.SMTP_FROM) return { status: 'not_configured' };
  if (!validAddr(to)) return { status: 'failed', error: 'Invalid notification email address' };
  const port = +e.SMTP_PORT || 587, tlsMode = (e.SMTP_TLS || (port === 465 ? 'implicit' : 'starttls')).toLowerCase();
  try { await smtpSend({ host: e.SMTP_HOST, port, tls: tlsMode, user: e.SMTP_USER, pass: e.SMTP_PASS, from: clean1(e.SMTP_FROM) }, to, clean1(`New order ${o.id} — ${o.customer.name} — ৳${o.total}`), orderText(o)); return { status: 'sent' }; }
  catch (err) { return { status: 'failed', error: String(err.message).slice(0, 160) }; }
}

// ---------- WhatsApp Business Cloud API ----------
async function sendWhatsApp(o, contact) {
  const e = process.env; if (!e.WA_TOKEN || !e.WA_PHONE_NUMBER_ID) return { status: 'not_configured' };
  const to = String(e.WA_TO || contact.whatsapp).replace(/\D/g, ''), c = o.customer;
  const items = o.items.map(i => `${i.name.en} x${i.qty}`).join(', ');
  const one = s => clean1(s).replace(/\s{2,}/g, ' ').slice(0, 300) || '-';              // template parameter-এ newline চলে না
  const payload = e.WA_TEMPLATE_NAME
    ? { messaging_product: 'whatsapp', to, type: 'template', template: { name: e.WA_TEMPLATE_NAME, language: { code: e.WA_TEMPLATE_LANG || 'en' }, components: [{ type: 'body', parameters: [o.id, c.name, c.phone, items, '৳' + o.total, `${c.address} ${c.district} ${c.area}`].map(t => ({ type: 'text', text: one(t) })) }] } }
    : { messaging_product: 'whatsapp', to, type: 'text', text: { body: orderText(o).slice(0, 3800) } };   // text শুধু ২৪ ঘণ্টার কথোপকথন উইন্ডোর মধ্যে কাজ করে
  try {
    const r = await fetch(`${e.WA_API_BASE || 'https://graph.facebook.com/v20.0'}/${encodeURIComponent(e.WA_PHONE_NUMBER_ID)}/messages`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + e.WA_TOKEN }, body: JSON.stringify(payload), signal: AbortSignal.timeout(10000) });
    const d = await r.json().catch(() => ({}));
    if (r.ok && d.messages && d.messages[0]) return { status: 'sent' };
    return { status: 'failed', error: String(d.error?.message || 'HTTP ' + r.status).slice(0, 160) };
  } catch (err) { return { status: 'failed', error: String(err.message).slice(0, 160) }; }
}
async function sendWebhook(o) {
  const u = process.env.NOTIFY_WEBHOOK_URL; if (!u) return { status: 'not_configured' };
  try { const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event: 'order.created', order: o }), signal: AbortSignal.timeout(8000) }); return r.ok ? { status: 'sent' } : { status: 'failed', error: 'HTTP ' + r.status }; }
  catch (err) { return { status: 'failed', error: String(err.message).slice(0, 160) }; }
}
async function notifyOrder(o, contact) {
  const [email, whatsapp, webhook] = await Promise.all([sendEmail(o, contact), sendWhatsApp(o, contact), sendWebhook(o)]);
  return { email, whatsapp, webhook };
}
const status = () => ({ email: !!(process.env.SMTP_HOST && process.env.SMTP_FROM), whatsapp: !!(process.env.WA_TOKEN && process.env.WA_PHONE_NUMBER_ID), webhook: !!process.env.NOTIFY_WEBHOOK_URL });
module.exports = { notifyOrder, status, orderText, smtpSend };
