import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')
};

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: process.env.FIREBASE_DATABASE_URL
});

const realtimeDb = admin.database();

async function initializeDevices() {
  try {
    console.log('🔧 Initializing devices...');

    const devices = {
      L1: { status: 'off', type: 'light', name: 'Light 1', location: 'Zone 1', lastUpdated: Date.now() },
      L2: { status: 'off', type: 'light', name: 'Light 2', location: 'Zone 2', lastUpdated: Date.now() },
      L3: { status: 'off', type: 'light', name: 'Light 3', location: 'Zone 3', lastUpdated: Date.now() },
      L4: { status: 'off', type: 'light', name: 'Light 4', location: 'Zone 4', lastUpdated: Date.now() },
      F1: { status: 'off', type: 'fan', name: 'Fan 1', location: 'Zone 1', lastUpdated: Date.now() },
      F2: { status: 'off', type: 'fan', name: 'Fan 2', location: 'Zone 2', lastUpdated: Date.now() },
      F3: { status: 'off', type: 'fan', name: 'Fan 3', location: 'Zone 3', lastUpdated: Date.now() },
      F4: { status: 'off', type: 'fan', name: 'Fan 4', location: 'Zone 4', lastUpdated: Date.now() }
    };

    await realtimeDb.ref('labs/CS101/devices').set(devices);

    console.log('✅ Devices initialized successfully!');
    console.log('📊 Initialized devices:', Object.keys(devices).join(', '));
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing devices:', error);
    process.exit(1);
  }
}

initializeDevices();