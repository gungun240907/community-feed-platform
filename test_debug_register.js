const BASE = 'https://client-eight-sigma-47.vercel.app/api';
const SUF = Date.now().toString(36).slice(-6);

async function req(method, path, { body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  return { status: res.status, data };
}

async function main() {
  // Step 1: Health check
  let r = await req('GET', '/health');
  console.log('HEALTH:', r.status, JSON.stringify(r.data));

  // Try registering with only minimal fields
  const userA = `rzp${SUF}`;
  r = await req('POST', '/auth/register', {
    body: { username: userA, email: `${userA}@x.dev`, password: 'Test12345!' },
  });
  console.log('\nREGISTER (minimal):', r.status, JSON.stringify(r.data));

  // Try with phone in E.164 format
  const userB = `rzpb${SUF}`;
  r = await req('POST', '/auth/register', {
    body: { username: userB, email: `${userB}@x.dev`, password: 'Test12345!', phone: '9876543210' },
  });
  console.log('REGISTER (phone no +):', r.status, JSON.stringify(r.data));

  // Check the auth controller to understand registration flow
  r = await req('POST', '/otp/request', {
    body: { email: `${userB}@x.dev`, channel: 'email' },
  });
  console.log('\nOTP request (email):', r.status, JSON.stringify(r.data));
}

main().catch((e) => { console.error('CRASHED:', e.message); process.exit(1); });