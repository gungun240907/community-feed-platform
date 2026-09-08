const BASE = 'https://client-eight-sigma-47.vercel.app/api';
const SUF = Date.now().toString(36).slice(-6);
const results = [];
let passCount = 0;
let failCount = 0;

async function req(method, path, { body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(BASE + path, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
      let data = null;
      try { data = await res.json(); } catch { data = null; }
      return { status: res.status, data };
    } catch (err) {
      lastErr = err;
      await new Promise((resolve) => setTimeout(resolve, 1500 * (attempt + 1)));
    }
  }
  throw lastErr;
}

function check(name, cond, extra = '') {
  const ok = !!cond;
  if (ok) passCount++; else failCount++;
  results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  [' + extra + ']' : ''}`);
}

async function main() {
  const uA = `ops_a_${SUF}`;
  const uB = `ops_b_${SUF}`;
  const phoneA = `+919${Math.floor(100000000 + Math.random() * 899999999)}`;
  const phoneB = `+919${Math.floor(100000000 + Math.random() * 899999999)}`;
  console.log(`\n===== FULL OPERATIONS TEST on ${BASE} =====\n`);

  // ---------- AUTH ----------
  let r = await req('POST', '/auth/register', { body: { username: uA, email: `${uA}@test.dev`, password: 'Test123!', displayName: 'Ops Test A', phone: phoneA } });
  check('AUTH register user A', r.status === 201, `status=${r.status} ${r.data?.error || ''}`);
  const tA = r.data?.token;
  check('AUTH register returns token A', !!tA);
  const idA = r.data?.user?._id;

  r = await req('POST', '/auth/register', { body: { username: uB, email: `${uB}@test.dev`, password: 'Test123!', displayName: 'Ops Test B', phone: phoneB } });
  check('AUTH register user B', r.status === 201, `status=${r.status} ${r.data?.error || ''}`);
  const tB = r.data?.token;
  check('AUTH register returns token B', !!tB);
  const idB = r.data?.user?._id;

  if (!tA || !tB) { console.log('Cannot continue without tokens'); process.exit(1); }

  r = await req('GET', '/auth/me', { token: tA });
  check('AUTH /auth/me', r.status === 200 && r.data?.user?.username === uA, `status=${r.status}`);

  r = await req('GET', '/auth/me', {});
  check('AUTH /auth/me without token => 401', r.status === 401, `status=${r.status}`);

  // ---------- FEED ----------
  r = await req('GET', '/feed/trending?limit=5');
  check('FEED trending', r.status === 200 && Array.isArray(r.data?.posts), `status=${r.status} posts=${r.data?.posts?.length}`);

  r = await req('GET', '/feed/personalized', { token: tA });
  check('FEED personalized', r.status === 200, `status=${r.status} ${r.data?.error || ''}`);

  // ---------- POSTS ----------
  r = await req('POST', '/posts', { token: tA, body: { content: `Full ops test post A ${SUF}. #testing #endtoend` } });
  check('POSTS create post', r.status === 201 && !!r.data?.post?._id, `status=${r.status} ${r.data?.error || ''}`);
  const postId = r.data?.post?._id;

  r = await req('GET', `/posts/${postId}`);
  check('POSTS get post', r.status === 200 && !!r.data?.post, `status=${r.status}`);

  // wait a moment so the post is indexed
  await new Promise((resolve) => setTimeout(resolve, 1500));

  r = await req('GET', '/search?q=endtoend');
  check('SEARCH find post', r.status === 200 && r.data?.posts?.length >= 1, `status=${r.status} found=${r.data?.posts?.length}`);

  r = await req('POST', `/posts/${postId}/like`, { token: tB });
  check('POSTS like', r.status === 200 && (r.data?.isLiked === true || r.data?.likeCount >= 0 || r.data != null), `status=${r.status} ${JSON.stringify(r.data || {}).substring(0, 80)}`);

  r = await req('POST', `/posts/${postId}/bookmark`, { token: tB });
  check('POSTS bookmark', r.status === 200, `status=${r.status} ${JSON.stringify(r.data || {}).substring(0, 80)}`);

  r = await req('POST', `/posts/${postId}/share`, { token: tB });
  check('POSTS share', r.status === 200, `status=${r.status} ${JSON.stringify(r.data || {}).substring(0, 80)}`);

  r = await req('POST', `/posts/${postId}/comments`, { token: tB, body: { text: 'Great test post from B!' } });
  check('POSTS comment', r.status === 201 || r.status === 200, `status=${r.status} ${r.data?.error || JSON.stringify(r.data || {}).substring(0, 80)}`);

  r = await req('GET', `/posts/${postId}/comments`);
  check('POSTS get comments', r.status === 200 && Array.isArray(r.data?.comments), `status=${r.status} comments=${r.data?.comments?.length}`);

  r = await req('POST', `/posts/${postId}/downvote`, { token: tB });
  check('POSTS downvote', r.status === 200, `status=${r.status} ${JSON.stringify(r.data || {}).substring(0, 80)}`);

  // ---------- REPORT (same endpoint the fixed button uses; new user has 0 rep -> 403 rep-gate) ----------
  r = await req('POST', `/admin/posts/${postId}/report`, { token: tB, body: { reason: 'spam' } });
  const reportStatus = r.status;
  const reportBody = JSON.stringify(r.data || {});
  check('REPORT endpoint reachable (403 rep-gate expected for new user)', [400, 403].includes(reportStatus), `status=${reportStatus} ${reportBody.substring(0, 100)}`);

  // ---------- USERS / SOCIAL ----------
  r = await req('GET', `/users/${uA}`);
  check('USERS get profile', r.status === 200 && r.data?.profile?.username === uA, `status=${r.status} ${r.data?.error || ''}`);

  r = await req('POST', `/users/${uA}/follow`, { token: tB });
  check('USERS follow', r.status === 200, `status=${r.status} ${r.data?.error || ''}`);

  r = await req('GET', `/users/${uA}/followers`);
  check('USERS followers list', r.status === 200 && Array.isArray(r.data?.followers), `status=${r.status} count=${r.data?.followers?.length}`);

  r = await req('GET', `/users/${uA}/following`);
  check('USERS following list', r.status === 200 && Array.isArray(r.data?.following), `status=${r.status} count=${r.data?.following?.length}`);

  r = await req('GET', `/users/${uA}/posts`);
  check('USERS user posts', r.status === 200 && Array.isArray(r.data?.posts), `status=${r.status}`);

  r = await req('DELETE', `/users/${uA}/follow`, { token: tB });
  check('USERS unfollow', r.status === 200, `status=${r.status} ${r.data?.error || ''}`);

  // ---------- NOTIFICATIONS ----------
  r = await req('GET', '/notifications', { token: tA });
  check('NOTIFICATIONS list', r.status === 200 && Array.isArray(r.data?.notifications), `status=${r.status} n=${r.data?.notifications?.length}`);

  r = await req('PUT', '/notifications/read-all', { token: tA });
  check('NOTIFICATIONS read-all', r.status === 200, `status=${r.status} ${r.data?.error || ''}`);

  // ---------- SUBSCRIPTIONS (no payment - just status/payments) ----------
  r = await req('GET', '/subscriptions/status', { token: tA });
  check('SUBSCRIPTIONS status', r.status === 200 && !!r.data?.subscription, `status=${r.status} ${r.data?.error || ''}`);

  r = await req('GET', '/subscriptions/payments', { token: tA });
  check('SUBSCRIPTIONS payments', r.status === 200 && Array.isArray(r.data?.payments), `status=${r.status}`);

  // ---------- SESSIONS / SECURITY ----------
  r = await req('GET', '/sessions', { token: tA });
  check('SESSIONS list', r.status === 200 && Array.isArray(r.data?.sessions), `status=${r.status} count=${r.data?.sessions?.length}`);

  r = await req('GET', '/login-logs', { token: tA });
  check('LOGIN-LOGS list', r.status === 200, `status=${r.status} ${r.data?.error || ''}`);

  // ---------- LANGUAGE (request only - OTP verify is via SMS, already confirmed by user) ----------
  r = await req('POST', '/language/request', { token: tA, body: { language: 'es' } });
  check('LANGUAGE request', r.status === 200, `status=${r.status} ${r.data?.error || ''}`);

  // ---------- REPUTATION ----------
  r = await req('GET', `/reputation/privileges/${idA}`);
  check('REPUTATION privileges', r.status === 200 && typeof r.data?.reputation === 'number', `status=${r.status} ${r.data?.error || ''}`);

  r = await req('GET', `/reputation/history/${idA}`);
  check('REPUTATION history', r.status === 200 && Array.isArray(r.data?.logs), `status=${r.status}`);

  r = await req('GET', '/reputation/can-transfer', { token: tA });
  check('REPUTATION can-transfer', r.status === 200, `status=${r.status} ${r.data?.error || ''}`);

  // ---------- SUPPORT ----------
  r = await req('POST', '/support', { token: tA, body: { subject: `Test ticket ${SUF}`, category: 'bug', message: 'Automated e2e test ticket.' } });
  check('SUPPORT create ticket', r.status === 201 || r.status === 200, `status=${r.status} ${r.data?.error || ''}`);

  r = await req('GET', '/support/tickets', { token: tA });
  check('SUPPORT list tickets', r.status === 200 && Array.isArray(r.data?.tickets), `status=${r.status}`);

  // ---------- SESSION LOGOUT + REVOKE ----------
  r = await req('POST', '/sessions/logout', { token: tB });
  check('SESSIONS logout', r.status === 200, `status=${r.status} ${r.data?.error || ''}`);

  r = await req('GET', '/auth/me', { token: tB });
  check('SESSIONS revoked token blocked', r.status === 401, `status=${r.status}`);

  // ---------- ADMIN (unauthenticated reachability check only) ----------
  r = await req('GET', '/admin/stats');
  check('ADMIN stats guarded', [401, 403].includes(r.status), `status=${r.status}`);

  r = await req('PUT', '/users/profile', { token: tA, body: { bio: 'Updated bio via e2e test.' } });
  check('USERS update profile', r.status === 200, `status=${r.status} ${r.data?.error || ''}`);

  console.log('\n================ RESULTS ================\n');
  results.forEach((line) => console.log('  ' + line));
  console.log(`\n${passCount} passed, ${failCount} failed\n`);
  process.exit(failCount ? 1 : 0);
}

main().catch((e) => { console.error('CRASHED:', e); process.exit(1); });