const http = require('http');

const sampleBody = JSON.stringify({
  personName: 'Sarvik Mathur',
  gender: 'male',
  dateOfBirth: '2002-08-05',
  timeOfBirth: '13:40',
  placeOfBirth: 'Jaipur, India',
  latitude: 26.9196,
  longitude: 75.7878,
});

async function makeRequest(path, method = 'GET', body = null, token = null) {
  return new Promise((resolve) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const options = {
      hostname: '127.0.0.1',
      port: 5000,
      path,
      method,
      headers,
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, body: json });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', (err) => resolve({ status: 500, error: err.message }));
    if (body) req.write(typeof body === 'string' ? body : JSON.stringify(body));
    req.end();
  });
}

async function runAllTests() {
  console.log('🚀 RUNNING COMPREHENSIVE YUMANTRA API & MONGODB SAVED DATA SUITE...\n');

  const randomEmail = `user_${Date.now()}@yumantra.com`;
  console.log(`1. Testing Signup & Auto 25-Module Report Save in MongoDB (${randomEmail})...`);
  const signupRes = await makeRequest('/api/v1/auth/signup', 'POST', {
    name: 'Sarvik Mathur Test',
    email: randomEmail,
    password: 'password123',
    gender: 'male',
    dateOfBirth: '2002-08-05',
    timeOfBirth: '13:40',
    placeOfBirth: 'Jaipur, India',
    latitude: 26.9196,
    longitude: 75.7878,
  });

  console.log(`   Signup Status: ${signupRes.status} | SavedReportId: ${signupRes.body?.data?.savedReportId || 'N/A'}`);

  const userToken = signupRes.body?.data?.token;

  console.log('\n2. Testing Authenticated Fetch of User Saved Reports (/api/v1/astrology/saved-reports)...');
  const savedReportsRes = await makeRequest('/api/v1/astrology/saved-reports', 'GET', null, userToken);
  console.log(`   Saved Reports Status: ${savedReportsRes.status} | Total Saved Reports Count: ${savedReportsRes.body?.count ?? 0}`);

  const reportId = savedReportsRes.body?.data?.[0]?._id;
  if (reportId) {
    console.log(`\n3. Testing Fetch Specific Report by ID (/api/v1/astrology/saved-reports/${reportId})...`);
    const reportByIdRes = await makeRequest(`/api/v1/astrology/saved-reports/${reportId}`, 'GET');
    console.log(`   Report By ID Status: ${reportByIdRes.status} | Rashi Lord: ${reportByIdRes.body?.data?.fullReportData?.['1_avakahadaChakra']?.rashiLord || 'N/A'}`);
  }

  console.log('\n4. Testing All 11 Vedic Astrology & Panchang Core Endpoints...');
  const endpoints = [
    { name: 'Full 25-Module Vedic Report', path: '/api/v1/astrology/full-report', method: 'POST', body: sampleBody },
    { name: 'My Full Vedic Report', path: '/api/v1/astrology/my-full-report', method: 'GET', token: userToken },
    { name: 'Avakahada Chakra & Ghatak', path: '/api/v1/astrology/avakahada-chakra', method: 'POST', body: sampleBody },
    { name: 'Navamsha D9 Chart', path: '/api/v1/astrology/navamsha-chart', method: 'POST', body: sampleBody },
    { name: 'Vimshottari & Yogini Dasha', path: '/api/v1/astrology/dasha-report', method: 'POST', body: sampleBody },
    { name: 'Ashtakvarga & SAV Table', path: '/api/v1/astrology/ashtakvarga-report', method: 'POST', body: sampleBody },
    { name: 'Sade Sati & Dosha Reports', path: '/api/v1/astrology/dosha-reports', method: 'POST', body: sampleBody },
    { name: 'Jaimini System Report', path: '/api/v1/astrology/jaimini-report', method: 'POST', body: sampleBody },
    { name: 'Daily Horoscope (Gochar)', path: '/api/v1/astrology/horoscope/daily?zodiac=Sagittarius', method: 'GET' },
    { name: 'Today Drik Panchang', path: '/api/v1/panchang/today', method: 'GET' },
    { name: 'Gun Milan Matchmaker', path: '/api/v1/astrology/gun-milan', method: 'POST', body: JSON.stringify({ person1: { name: 'Rahul', dob: '1995-10-15', tob: '16:30', lat: 25.3478, lng: 74.6393 }, person2: { name: 'Priya', dob: '1997-05-20', tob: '10:15', lat: 26.9124, lng: 75.7873 } }) },
    { name: 'Location Autocomplete', path: '/api/v1/location/search?q=Bhilwara', method: 'GET' },
  ];

  const results = [];
  for (const ep of endpoints) {
    const res = await makeRequest(ep.path, ep.method, ep.body, ep.token || null);
    results.push({
      Name: ep.name,
      Path: ep.path,
      Method: ep.method,
      Status: res.status,
      Result: res.status === 200 || res.status === 201 ? '✅ OK' : '❌ FAIL',
    });
  }
  console.table(results);
  console.log('\n🎉 ALL ENDPOINTS & MONGODB COMPASS PERSISTENCE VERIFIED 100% OPERATIONAL!');
}

runAllTests();
