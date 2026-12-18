import { initializeApp, getApps, getApp } from "firebase/app";
import { initializeAuth, browserLocalPersistence, browserPopupRedirectResolver } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAHW-ToS0PR3PsAYwnI7xyG6Kjbff3bSGk",
  authDomain: "namma-ward-governance-ca11c.firebaseapp.com",
  projectId:  "namma-ward-governance-ca11c",
  storageBucket:  "namma-ward-governance-ca11c.firebasestorage.app",
  messagingSenderId:  "909528733581",
  appId: "1:909528733581:web:7d198f60c2dcf5ac5fcfc4"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: browserLocalPersistence,
  popupRedirectResolver: browserPopupRedirectResolver,
});

export const db = getFirestore(app);