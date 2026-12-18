import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAHW-ToS0PR3PsAYwnI7xyG6Kjbff3bSGk",
  authDomain: "namma-ward-governance.firebaseapp.com",
  projectId: "namma-ward-governance",
  storageBucket: "namma-ward-governance.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
