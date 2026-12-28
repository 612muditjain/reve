const { cert, getApps, initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getMessaging } = require('firebase-admin/messaging');

const requiredCredentials = [
  'FIREBASE_PROJECT_ID',
  'FIREBASE_CLIENT_EMAIL',
  'FIREBASE_PRIVATE_KEY_BASE64',
];

function getFirebasePrivateKey() {
  const b64 = process.env.FIREBASE_PRIVATE_KEY_BASE64;
  if (!b64) return null;
  // Base64 string ko decode karke actual PEM private key banao
  return Buffer.from(b64, 'base64').toString('utf8');
}

function isFirebaseConfigured() {
  return requiredCredentials.every((key) => Boolean(process.env[key]))
    && Boolean(getFirebasePrivateKey());
}

function getFirebaseApp() {
  const missing = requiredCredentials.filter((key) => !process.env[key]);
  if (!getFirebasePrivateKey()) {
    missing.push('FIREBASE_PRIVATE_KEY_BASE64 (empty or invalid)');
  }
  if (missing.length > 0) {
    const error = new Error(
      `Firebase Admin is not configured. Missing: ${missing.join(', ')}`
    );
    error.code = 'FIREBASE_NOT_CONFIGURED';
    throw error;
  }

  const app = getApps().find((firebaseApp) => firebaseApp.name === '[DEFAULT]')
    || initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: getFirebasePrivateKey(),
      }),
    });

  return app;
}

function getFirebaseAuth() {
  return getAuth(getFirebaseApp());
}

function getFirebaseMessaging() {
  return getMessaging(getFirebaseApp());
}

async function verifyFirebaseToken(idToken) {
  try {
    const decoded = await getFirebaseAuth().verifyIdToken(idToken);
    return {
      uid: decoded.uid,
      email: decoded.email,
      name: decoded.name || '',
      picture: decoded.picture || '',
      emailVerified: decoded.email_verified || false,
    };
  } catch (error) {
    console.error('[Firebase] Token verification failed:', error.code, '|', error.message);
    throw error;
  }
}

module.exports = {
  verifyFirebaseToken,
  getFirebaseMessaging,
  isFirebaseConfigured,
};