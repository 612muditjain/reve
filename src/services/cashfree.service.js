// src/services/cashfree.service.js
const https = require('https');
const crypto = require('crypto');

const API_VERSION = '2023-08-01';

function getBaseUrl() {
  return process.env.CASHFREE_ENV === 'production'
    ? 'https://api.cashfree.com/pg'
    : 'https://sandbox.cashfree.com/pg';
}

function getCredentials() {
  const clientId = process.env.CASHFREE_CLIENT_ID;
  const clientSecret = process.env.CASHFREE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    const error = new Error('Cashfree credentials are not configured.');
    error.statusCode = 503;
    throw error;
  }
  return { clientId, clientSecret };
}

function cashfreeRequest(method, path, body, idempotencyKey) {
  const { clientId, clientSecret } = getCredentials();
  const requestBody = body ? JSON.stringify(body) : null;
  const url = new URL(`${getBaseUrl()}${path}`);

  return new Promise((resolve, reject) => {
    const request = https.request(
      url,
      {
        method,
        headers: {
          'x-client-id': clientId,
          'x-client-secret': clientSecret,
          'x-api-version': API_VERSION,
          ...(idempotencyKey ? { 'x-idempotency-key': idempotencyKey } : {}),
          ...(requestBody
            ? {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(requestBody),
              }
            : {}),
        },
        timeout: 15000,
      },
      (response) => {
        let responseBody = '';
        response.setEncoding('utf8');
        response.on('data', (chunk) => {
          responseBody += chunk;
        });
        response.on('end', () => {
          let result = null;
          try {
            result = responseBody ? JSON.parse(responseBody) : {};
          } catch (_) {
            // ⭐ Non-JSON body (HTML error page, empty body, WAF page, etc.)
            console.error('[Cashfree] Non-JSON response', {
              status: response.statusCode,
              path,
              bodyPreview: responseBody.slice(0, 500),
            });
            const error = new Error(
              `Cashfree returned a non-JSON response (HTTP ${response.statusCode}). ` +
                `Body: ${responseBody.slice(0, 300) || '<empty>'}`
            );
            error.statusCode = 502;
            error.cashfreeStatus = response.statusCode;
            error.cashfreeBody = responseBody;
            return reject(error);
          }

          if (response.statusCode < 200 || response.statusCode >= 300) {
            console.error('[Cashfree] API error', {
              status: response.statusCode,
              path,
              result,
            });
            const error = new Error(
              result?.message ||
                result?.error_description ||
                `Cashfree request failed (HTTP ${response.statusCode}).`
            );
            error.statusCode = 502;
            error.cashfreeStatus = response.statusCode;
            error.cashfreeBody = result;
            return reject(error);
          }
          return resolve(result);
        });
      }
    );

    request.on('timeout', () => {
      request.destroy(new Error('Cashfree request timed out.'));
    });
    request.on('error', (error) => {
      error.statusCode = 502;
      reject(error);
    });
    if (requestBody) request.write(requestBody);
    request.end();
  });
}

function normalizePhone(rawPhone) {
  let phone = String(rawPhone || '').replace(/\D/g, '');
  if (phone.length === 12 && phone.startsWith('91')) phone = phone.slice(2);
  if (phone.length === 11 && phone.startsWith('0')) phone = phone.slice(1);
  if (!/^\d{10}$/.test(phone)) {
    const error = new Error('Cashfree requires a valid 10-digit phone number.');
    error.statusCode = 400;
    throw error;
  }
  return phone;
}

function createCashfreeOrder(order, user, customerPhone) {
  const customerId = String(user._id);
  const customerName = String(user.name || 'Customer').slice(0, 100);
  const customerEmail = String(user.email || '').slice(0, 100);
  const phone = normalizePhone(customerPhone);

  const amount = Number(order.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    const error = new Error('Order amount is invalid for Cashfree.');
    error.statusCode = 500;
    throw error;
  }

  const currency = String(order.currency || 'INR').toUpperCase();
  if (currency !== 'INR') {
    const error = new Error('Cashfree checkout requires INR currency.');
    error.statusCode = 400;
    throw error;
  }

  const orderMeta = {};
  if (process.env.CASHFREE_RETURN_URL) {
    orderMeta.return_url = process.env.CASHFREE_RETURN_URL;
  }
  if (process.env.CASHFREE_WEBHOOK_URL) {
    orderMeta.notify_url = process.env.CASHFREE_WEBHOOK_URL;
  }

  return cashfreeRequest(
    'POST',
    '/orders',
    {
      order_id: String(order.orderNumber),
      order_amount: amount,
      order_currency: currency,
      customer_details: {
        customer_id: customerId,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: phone,
      },
      order_meta: orderMeta,
    },
    crypto.randomBytes(16).toString('hex')
  );
}

function getCashfreeOrder(orderId) {
  return cashfreeRequest('GET', `/orders/${encodeURIComponent(orderId)}`);
}

function verifyCashfreeWebhook(signature, timestamp, rawBody) {
  const secret = process.env.CASHFREE_CLIENT_SECRET;
  if (!secret || !signature || !timestamp || !rawBody) return false;

  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}${rawBody}`)
    .digest('base64');
  const expectedBuffer = Buffer.from(expected);
  const signatureBuffer = Buffer.from(signature);
  return (
    expectedBuffer.length === signatureBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, signatureBuffer)
  );
}

module.exports = {
  createCashfreeOrder,
  getCashfreeOrder,
  verifyCashfreeWebhook,
};