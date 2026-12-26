/**
 * Firebase env flags with ZERO SDK imports.
 *
 * Marketing pages and shared stores only need to know whether Firebase is
 * configured. Importing `./firebase` pulls in the Firebase app/auth/firestore
 * SDKs, which is wasted bytes on public pages when Supabase is the live
 * backend. Keep this module SDK-free.
 */

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseConfig = config;

export const isFirebaseConfigured = Boolean(
  config.apiKey && config.projectId && config.appId,
);

export const isStorageConfigured = Boolean(
  isFirebaseConfigured && config.storageBucket,
);
