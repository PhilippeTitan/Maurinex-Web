(async () => {
  try {
    console.log('Testing /api/login with password "admin"...');
    const loginRes = await fetch('http://localhost:3001/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'admin' })
    });
    const loginData = await loginRes.json();
    console.log('/api/login status:', loginRes.status, 'body:', loginData);

    console.log('\nTesting /api/libretranslate/full-status with SECRET_TOKEN...');
    const statusRes = await fetch('http://localhost:3001/api/libretranslate/full-status', {
      method: 'GET',
      headers: { 'Authorization': 'Bearer a3b6d9f8-8c1e-4b7f-9d3c-6a2b8e1d4f7c' }
    });
    const statusData = await statusRes.json();
    console.log('/api/libretranslate/full-status status:', statusRes.status, 'body:', statusData);
  } catch (err) {
    console.error('Error testing APIs:', err);
  }
})();
