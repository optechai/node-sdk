// Mock of the `lorikeet login` server side for fern/smoke/login.sh. Seals like support cliLogin.crypto.ts.
import http from 'node:http'
import crypto from 'node:crypto'
const sha = (v) => crypto.createHash('sha256').update(v).digest('hex')
const b64 = (b) => Buffer.from(b).toString('base64url')
function seal(cliPub, plaintext, aad) {
  const peer = crypto.createPublicKey({ key: { kty: 'OKP', crv: 'X25519', x: cliPub }, format: 'jwk' })
  const eph = crypto.generateKeyPairSync('x25519')
  const epk = Buffer.from(eph.publicKey.export({ format: 'jwk' }).x, 'base64url')
  const shared = crypto.diffieHellman({ privateKey: eph.privateKey, publicKey: peer })
  const key = Buffer.from(crypto.hkdfSync('sha256', shared, Buffer.concat([epk, Buffer.from(cliPub, 'base64url')]), 'lorikeet-cli-login-v1', 32))
  const nonce = crypto.randomBytes(12)
  const c = crypto.createCipheriv('aes-256-gcm', key, nonce); c.setAAD(Buffer.from(aad))
  const ct = Buffer.concat([c.update(plaintext, 'utf8'), c.final(), c.getAuthTag()])
  return { alg: 'X25519-HKDF-SHA256-A256GCM', epk: b64(epk), nonce: b64(nonce), ciphertext: b64(ct) }
}
const reqs = new Map(); const keys = new Map()
const read = (r) => new Promise((ok) => { let d = ''; r.on('data', (c) => (d += c)); r.on('end', () => ok(d)) })
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'); const raw = await read(req)
  const send = (s, b) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(b === undefined ? '' : JSON.stringify(b)) }

  if (req.method === 'POST' && url.pathname === '/v1/cli-login/requests') {
    const body = JSON.parse(raw); const id = crypto.randomUUID()
    const userCode = body.mode === 'code' ? 'ABCD-EFGH' : undefined
    reqs.set(id, { ...body, status: 'PENDING', userCode })
    console.error('START', JSON.stringify({ ...body, publicKey: body.publicKey.length }))
    return send(201, { requestId: id, approveUrl: `http://localhost:${process.env.PORT ?? 4011}/approve?request=${id}`, userCode, expiresIn: 600, interval: 1 })
  }
  if (url.pathname === '/approve') {
    const id = url.searchParams.get('request'); const r = reqs.get(id)
    if (url.searchParams.get('deny')) { r.status = 'DENIED'; return send(200, {}) }
    const clientId = 'cli_' + crypto.randomBytes(4).toString('hex'); const secret = crypto.randomBytes(16).toString('hex')
    keys.set(clientId, secret)
    r.sealed = seal(r.publicKey, JSON.stringify({ clientId, clientSecret: secret }), id); r.status = 'APPROVED'
    if (r.mode === 'loopback') {
      const code = crypto.randomBytes(32).toString('base64url'); r.codeHash = sha(code)
      res.writeHead(302, { location: `http://127.0.0.1:${r.redirectPort}/callback?request=${id}&code=${code}` }); return res.end()
    }
    return send(200, { ok: true })
  }
  const m = url.pathname.match(/^\/v1\/cli-login\/requests\/(.+)\/token$/)
  if (m) {
    const r = reqs.get(m[1]); const body = JSON.parse(raw)
    const err = (e) => send(400, { status: 'error', error: e, message: e })
    if (!r || sha(body.verifier) !== r.verifierHash) return err('invalid_grant')
    if (r.status === 'DENIED') return err('access_denied')
    if (r.status !== 'APPROVED') return err('authorization_pending')
    if (r.mode === 'loopback') { if (!body.callbackCode) return err('authorization_pending'); if (sha(body.callbackCode) !== r.codeHash) return err('invalid_grant') }
    reqs.delete(m[1])
    return send(200, { status: 'ok', sealed: r.sealed, access: r.access, expiresAt: '2027-03-10T00:00:00.000Z' })
  }
  if (req.method === 'DELETE' && url.pathname === '/v1/cli-login/key') {
    const id = (req.headers.authorization || '').replace(/^Bearer /, ''); const secret = keys.get(id)
    const want = secret && crypto.createHmac('sha256', secret).update(raw).digest('base64').replace(/\+/g, '-').replace(/\//g, '_')
    console.error('LOGOUT', id, want === req.headers['x-lorikeet-signature'] ? 'SIG_OK' : 'SIG_BAD')
    if (!secret || want !== req.headers['x-lorikeet-signature']) return send(401, {})
    keys.delete(id); return send(204)
  }
  send(404, { message: 'nope' })
}).listen(Number(process.env.PORT ?? 4011), () => console.error('mock up'))
