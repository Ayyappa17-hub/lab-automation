import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyAgk2IWPDv8hiSr8cBbpEJQCh4eALYwF14",
  authDomain: "smart-lab-automation-96401.firebaseapp.com",
  databaseURL: "https://smart-lab-automation-96401-default-rtdb.firebaseio.com",
  projectId: "smart-lab-automation-96401",
  storageBucket: "smart-lab-automation-96401.firebasestorage.app",
  messagingSenderId: "1080396166121",
  appId: "1:1080396166121:web:a39a24edf9cde1ebbcd178",
  measurementId: "G-8VJNXCCFFB"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const realtimeDb = getDatabase(app);
export default app;