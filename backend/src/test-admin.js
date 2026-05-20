// Тест admin API
const BASE = 'http://localhost:3001/api';

async function test() {
  // 1. Логинимся как админ
  const loginRes = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@edumatch.ru', password: 'admin123' })
  });
  const loginData = await loginRes.json();
  console.log('Login:', loginRes.status, loginData.user?.role);

  if (!loginData.token) {
    console.log('Login failed:', loginData);
    return;
  }

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${loginData.token}`
  };

  // 2. Тестируем все admin endpoints
  const endpoints = [
    '/admin/stats',
    '/admin/users',
    '/admin/tutors',
    '/admin/reviews',
    '/admin/bookings',
    '/admin/applications',
    '/admin/profile-changes',
    '/admin/chat',
  ];

  for (const ep of endpoints) {
    try {
      const res = await fetch(`${BASE}${ep}`, { headers });
      const data = await res.json();
      const count = Array.isArray(data) ? data.length : JSON.stringify(data);
      console.log(`${ep}: status=${res.status}, data=${count}`);
    } catch (e) {
      console.log(`${ep}: ERROR - ${e.message}`);
    }
  }
}

test().catch(console.error);
