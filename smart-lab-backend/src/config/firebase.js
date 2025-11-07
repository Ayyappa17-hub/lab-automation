import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

console.log('🔍 Checking Firebase configuration...');

const requiredVars = {
  'FIREBASE_PROJECT_ID': process.env.FIREBASE_PROJECT_ID,
  'FIREBASE_CLIENT_EMAIL': process.env.FIREBASE_CLIENT_EMAIL,
  'FIREBASE_PRIVATE_KEY': process.env.FIREBASE_PRIVATE_KEY,
  'FIREBASE_DATABASE_URL': process.env.FIREBASE_DATABASE_URL
};

const missingVars = Object.entries(requiredVars)
  .filter(([key, value]) => !value)
  .map(([key]) => key);

if (missingVars.length > 0) {
  console.error('❌ Missing environment variables:', missingVars.join(', '));
  console.error('⚠️ Please check your .env file');
  process.exit(1);
}

console.log('📋 Firebase Configuration:');
console.log('  Project ID:', process.env.FIREBASE_PROJECT_ID);
console.log('  Client Email:', process.env.FIREBASE_CLIENT_EMAIL);
console.log('  Database URL:', process.env.FIREBASE_DATABASE_URL);
console.log('  Private Key:', process.env.FIREBASE_PRIVATE_KEY ? '✓ Present' : '✗ Missing');

try {
  const serviceAccount = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
  };

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: process.env.FIREBASE_DATABASE_URL
  });

  console.log('✅ Firebase Admin SDK initialized successfully');

  // Test database connection
  const db = admin.database();
  
  const testConnection = async () => {
    try {
      // Test if we can read from database
      const labsRef = db.ref('labs');
      const labsSnapshot = await labsRef.once('value');
      
      if (labsSnapshot.exists()) {
        console.log('✅ Connected to Firebase Realtime Database');
        console.log('✅ Database structure verified');
      } else {
        console.log('⚠️ Database is empty - import initial data');
      }
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
    }
  };

  // Run test after initialization
  setTimeout(testConnection, 1000);

} catch (error) {
  console.error('❌ Firebase initialization failed:');
  console.error('  Error:', error.message);
  if (error.message.includes('private_key')) {
    console.error('  → Check FIREBASE_PRIVATE_KEY format in .env');
  }
  process.exit(1);
}

export const db = admin.database();
export const auth = admin.auth();
export default admin;
