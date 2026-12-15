// Minimal Web Push sender (RFC 8030 + RFC 8291 aes128gcm + RFC 8292 VAPID). No extra package needed.
import crypto from 'node:crypto';

const b64u = { enc: (b) => Buffer.from(b).toString('base64url'), dec: (s) => Buffer.from(String(s), 'base64url') };
const HOSTS = [/(^|\.)fcm\.googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)notify\.windows\.com$/];

export function endpointOk(endpoint) {
  try {
    const u = new URL(endpoint);
    return u.protocol === 'https:' && HOSTS.some((r) => r.test(u.hostname));
  } catch { return false; }
}

export function encrypt(payload, p256dh, auth, opt = {}) {
  const uaPub = b64u.dec(p256dh);
  const authSecret = b64u.dec(auth);
  const ecdh = crypto.createECDH('prime256v1');
  if (opt.asPrivate) ecdh.setPrivateKey(b64u.dec(opt.asPrivate)); else ecdh.generateKeys();
  const asPub = ecdh.getPublicKey();
  const secret = ecdh.computeSecret(uaPub);
  const keyInfo = Buffer.concat([Buffer.from('WebPush: info\0'), uaPub, asPub]);
  const ikm = Buffer.from(crypto.hkdfSync('sha256', secret, authSecret, keyInfo, 32));
  const salt = opt.salt ? b64u.dec(opt.salt) : crypto.randomBytes(16);
  const cek = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0'), 16));
  const nonce = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\0'), 12));
  const c = crypto.createCipheriv('aes-128-gcm', cek, nonce);
  const ct = Buffer.concat([c.update(Buffer.concat([Buffer.from(payload), Buffer.from([2])])), c.final(), c.getAuthTag()]);
  const rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
  return Buffer.concat([salt, rs, Buffer.from([asPub.length]), asPub, ct]);
}

export function vapidHeader(endpoint, pub, priv, subject) {
  const x = b64u.dec(pub).subarray(1, 33), y = b64u.dec(pub).subarray(33, 65);
  const key = crypto.createPrivateKey({ key: { kty: 'EC', crv: 'P-256', x: b64u.enc(x), y: b64u.enc(y), d: priv }, format: 'jwk' });
  const head = b64u.enc(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const claims = b64u.enc(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject }));
  const sig = crypto.sign('sha256', Buffer.from(`${head}.${claims}`), { key, dsaEncoding: 'ieee-p1363' });
  return `vapid t=${head}.${claims}.${b64u.enc(sig)}, k=${pub}`;
}

// Returns the HTTP status (201 = sent, 404/410 = subscription is dead, 0 = network/config problem).
export async function sendWebPush(sub, payload, { ttl = 3600, urgency = 'high' } = {}) {
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || 'mailto:admin@groundzeromuri.in';
  if (!pub || !priv || !endpointOk(sub.endpoint)) return 0;
  try {
    const body = encrypt(JSON.stringify(payload), sub.p256dh, sub.auth);
    const res = await fetch(sub.endpoint, {
      method: 'POST',
      headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: String(ttl), Urgency: urgency, Authorization: vapidHeader(sub.endpoint, pub, priv, subject) },
      body,
      signal: AbortSignal.timeout(8000),
    });
    return res.status;
  } catch { return 0; }
}
