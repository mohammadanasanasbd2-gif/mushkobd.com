/* Run: node tests/notifications.test.js — uses fake SMTP + fake WhatsApp servers on localhost (no internet, no real messages). */
const net = require('net'), http = require('http'), { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');
const mails = [], waCalls = []; let waMode = 'ok';
const smtp = net.createServer(s => { let data = '', inData = false; s.on('error', () => {}); s.write('220 fake\r\n');
  s.on('data', d => { const t = d.toString(); if (inData) { data += t; if (data.endsWith('\r\n.\r\n')) { inData = false; mails.push(data); s.write('250 queued\r\n'); } return; }
    for (const l of t.split('\r\n').filter(Boolean)) { if (l.startsWith('EHLO')) s.write('250-fake\r\n250 AUTH PLAIN\r\n'); else if (l.startsWith('AUTH')) s.write('235 ok\r\n'); else if (l.startsWith('MAIL') || l.startsWith('RCPT')) { mails.push(l); s.write('250 ok\r\n'); } else if (l === 'DATA') { inData = true; data = ''; s.write('354 go\r\n'); } else if (l === 'QUIT') s.end('221 bye\r\n'); } }); });
const wa = http.createServer((q, r) => { let b = ''; q.on('data', d => b += d); q.on('end', () => { waCalls.push({ url: q.url, auth: q.headers.authorization, body: JSON.parse(b) }); r.writeHead(waMode === 'ok' ? 200 : 400, { 'Content-Type': 'application/json' }); r.end(JSON.stringify(waMode === 'ok' ? { messages: [{ id: 'wamid.X' }] } : { error: { message: 'Invalid token' } })); }); });
const post = (port, p, b) => fetch(`http://127.0.0.1:${port}${p}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(async r => ({ s: r.status, d: await r.json() }));
const order = { customer: { name: 'Rahim Uddin', phone: '01712345678', address: 'Banshkhali, Chattogram', notes: 'Call before delivery' }, items: [{ id: 'fresh-250', qty: 2 }] };
function start(port, env) { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mb-')); fs.cpSync(path.join(__dirname, '..'), dir, { recursive: true, filter: s => !s.includes('db.json') });
  const p = spawn('node', ['server/index.js'], { cwd: dir, env: { ...process.env, PORT: port, ADMIN_PASSWORD: 'TestPass12345', ...env } }); return new Promise(r => p.stdout.on('data', d => String(d).includes('running') && r(p))); }
(async () => {
  await new Promise(r => smtp.listen(2525, r)); await new Promise(r => wa.listen(2526, r));
  // 1) nothing configured → order saved, channels "not_configured"
  let p = await start(3401, { SMTP_HOST: '', WA_TOKEN: '' }); let r = await post(3401, '/api/orders', order);
  assert.equal(r.s, 201); assert.equal(r.d.notifications.email.status, 'not_configured'); assert.equal(r.d.notifications.whatsapp.status, 'not_configured'); assert.equal(r.d.total, 200); p.kill(); console.log('ok: not configured is reported honestly, order saved, total', r.d.total);
  // 2) both configured against fakes → sent
  p = await start(3402, { SMTP_HOST: '127.0.0.1', SMTP_PORT: '2525', SMTP_TLS: 'none', SMTP_USER: 'u', SMTP_PASS: 'p', SMTP_FROM: 'Mushko <shop@example.com>', WA_TOKEN: 'secret-token', WA_PHONE_NUMBER_ID: '123', WA_API_BASE: 'http://127.0.0.1:2526' });
  r = await post(3402, '/api/orders', order); assert.equal(r.s, 201); assert.equal(r.d.notifications.email.status, 'sent'); assert.equal(r.d.notifications.whatsapp.status, 'sent');
  assert(mails.some(m => m === 'RCPT TO:<mushkobd@gmai.com>'), 'email goes to the address from contact.js');
  const body = Buffer.from(mails.find(m => m.includes('base64')).split('\r\n\r\n')[1].replace(/\r\n/g, ''), 'base64').toString(); assert(body.includes(r.d.id) && body.includes('Rahim Uddin') && body.includes('Call before delivery') && body.includes('TOTAL: ৳200'));
  assert.equal(waCalls[0].body.to, '8801330494527'); assert.equal(waCalls[0].auth, 'Bearer secret-token'); assert(waCalls[0].body.text.body.includes(r.d.id)); assert(!JSON.stringify(r.d).includes('secret-token'));
  console.log('ok: email + WhatsApp API called with order details; secret never in response'); p.kill();
  // 3) WhatsApp API rejects → order still saved, status failed, error hidden from customer
  waMode = 'bad'; p = await start(3403, { SMTP_HOST: '', WA_TOKEN: 'bad', WA_PHONE_NUMBER_ID: '123', WA_API_BASE: 'http://127.0.0.1:2526' });
  r = await post(3403, '/api/orders', order); assert.equal(r.s, 201); assert.equal(r.d.notifications.whatsapp.status, 'failed'); assert.equal(r.d.notifications.whatsapp.error, undefined); p.kill(); console.log('ok: failed WhatsApp -> order kept, status "failed"');
  smtp.close(); wa.close(); console.log('ALL NOTIFICATION TESTS PASSED'); process.exit(0);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
