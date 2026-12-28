require('dotenv').config();

const autocannon = require('autocannon');

const url = new URL(
  process.env.LOGIN_TEST_URL || 'http://localhost:5000/api/v1/auth/login'
);
const loopbackHosts = new Set(['localhost', '127.0.0.1', '[::1]']);

if (!['http:', 'https:'].includes(url.protocol) || !loopbackHosts.has(url.hostname)) {
  console.error('Login load tests are restricted to localhost URLs.');
  process.exit(1);
}

const { LOGIN_TEST_EMAIL, LOGIN_TEST_PASSWORD } = process.env;
if (!LOGIN_TEST_EMAIL || !LOGIN_TEST_PASSWORD) {
  console.error('Set LOGIN_TEST_EMAIL and LOGIN_TEST_PASSWORD for a local test account.');
  process.exit(1);
}

const instance = autocannon(
  {
    url: url.toString(),
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: LOGIN_TEST_EMAIL,
      password: LOGIN_TEST_PASSWORD,
    }),
    amount: 10000,
    connections: 100,
    pipelining: 1,
    timeout: 20,
  },
  (err, result) => {
    if (err) {
      console.error('Load test failed:', err);
      process.exitCode = 1;
      return;
    }

    console.log('\n========== LOAD TEST RESULT ==========');
    console.log('Total requests      :', result.requests.total);
    console.log('Duration (sec)      :', result.duration);
    console.log('Avg Req/sec         :', result.requests.average);
    console.log('Avg Latency (ms)    :', result.latency.average);
    console.log('p50 Latency (ms)    :', result.latency.p50);
    console.log('p99 Latency (ms)    :', result.latency.p99);
    console.log('Max Latency (ms)    :', result.latency.max);
    console.log(
      'Throughput (MB/s)   :',
      (result.throughput.average / 1024 / 1024).toFixed(2)
    );
    console.log('2xx responses       :', result['2xx']);
    console.log('Non-2xx responses   :', result.non2xx);
    console.log('Errors              :', result.errors);
    console.log('Timeouts            :', result.timeouts);
    console.log('======================================\n');
  }
);

autocannon.track(instance, { renderProgressBar: true });
