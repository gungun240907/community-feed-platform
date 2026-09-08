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

function fmt(label, status) {
  return `${status} ${label}`;
}

async function main() {
  const userA = `rzptest_${SUF}`;
  const phone = `+9199${Math.floor(10000000 + Math.random() * 89999999)}`;
  console.log(`\n========== RAZORPAY TEST on ${BASE} ==========`);
  console.log(`User: ${userA} / phone: ${phone}\n`);

  // Register
  let r = await req('POST', '/auth/register', {
    body: {
      username: userA,
      email: `${userA}@test.dev`,
      password: 'Test123!',
      displayName: 'RZP Test',
      phone,
    },
  });
  console.log('[AUTH] register:', fmt(userA, r.status), r.data?.error || `id=${r.data?.user?._id}`);
  if (r.status !== 201) { console.log('CANNOT CONTINUE - no token'); return; }
  const tA = r.data?.token;
  const aId = r.data?.user?._id;

  // Get subscription status before
  r = await req('GET', '/subscriptions/status', { token: tA });
  console.log('[SUB] status before:', fmt('GET /subscriptions/status', r.status), JSON.stringify(r.data));

  // Create subscription -> should generate Razorpay order if configured
  console.log('\n[RAZORPAY] create-subscription (bronze):');
  r = await req('POST', '/subscriptions/create-subscription', { token: tA, body: { plan: 'bronze' } });
  console.log('  Response:', r.status, JSON.stringify(r.data));
  if (r.status === 200 && r.data?.order_id) {
    console.log('  => RAZORPAY IS CONFIGURED. Order created:', r.data.order_id);
    console.log('  key_id:', r.data.key_id);
    console.log('  amount:', r.data.amount, r.data.currency);

    // Now simulate the verify-payment call with a fake (or captured) Razorpay payment.
    // In test mode, the razorpay_signature must be the HMAC-SHA256(order_id + '|' + payment_id, key_secret).
    // We cannot create a real payment via this API, but we can test the signature
    // verification path. Since we don't have the key_secret on the server,
    // let's try and see what error we get (this proves the endpoint is reachable).
    console.log('\n[RAZORPAY] verify-payment (fake payment):');
    r = await req('POST', '/subscriptions/verify-payment', {
      token: tA,
      body: {
        razorpay_payment_id: 'pay_test_fake123',
        razorpay_order_id: r.data.order_id,
        razorpay_signature: 'deadbeefdeadbeef',
        plan: 'bronze',
      },
    });
    console.log('  Response:', r.status, JSON.stringify(r.data));
    if (r.status === 400 && r.data?.error === 'Payment signature verification failed') {
      console.log('  => Signature verification WORKS (rejected fake signature)');
    }

    // Get payment history
    r = await req('GET', '/subscriptions/payments', { token: tA });
    console.log('\n[PAYMENTS] history:', r.status, JSON.stringify(r.data));
  } else if (r.status === 503) {
    console.log('  => RAZORPAY IS NOT CONFIGURED on production (503).');
  } else if (r.data?.subscription) {
    console.log('  => DEV MODE activated (no razorpay). Subscription active.');
  }

  console.log('\n========== TEST COMPLETE ==========\n');
}

main().catch((e) => { console.error('CRASHED:', e.message); process.exit(1); });