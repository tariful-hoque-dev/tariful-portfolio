// Portfolio contact form: sends each message straight to my Gmail.
// Deploy as a web app: Execute as "Me", Who has access "Anyone".
const TO = 'tarifulhoque347@gmail.com';
const MAX_PER_HOUR = 20; // stops anyone from flooding the inbox

function doGet() {
  return reply(true, 'Contact form is ready.');
}

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.botcheck) return reply(true, 'ok'); // only bots fill this field

  const name = String(p.name || '').replace(/\s+/g, ' ').trim().slice(0, 100);
  const email = String(p.email || '').trim().slice(0, 200);
  const message = String(p.message || '').trim().slice(0, 3000);
  if (!name || message.length < 10 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(email)) {
    return reply(false, 'Please check the form.');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const cache = CacheService.getScriptCache();
    const key = 'sent-' + Math.floor(Date.now() / 3600000);
    const sent = Number(cache.get(key)) || 0;
    if (sent >= MAX_PER_HOUR) return reply(false, 'Too many messages, try again later.');
    MailApp.sendEmail({
      to: TO,
      replyTo: email,
      name: 'Portfolio contact form',
      subject: 'Portfolio message from ' + name,
      body: message + '\n\n----\nName: ' + name + '\nEmail: ' + email + '\n\nPress Reply to answer.',
    });
    cache.put(key, String(sent + 1), 3600);
    return reply(true, 'sent');
  } finally {
    lock.releaseLock();
  }
}

function reply(success, message) {
  return ContentService.createTextOutput(JSON.stringify({ success: success, message: message }))
    .setMimeType(ContentService.MimeType.JSON);
}
