"use client";

import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  "projectId": "studio-8543874103-a3a1a",
  "appId": "1:1083362696956:web:6c1f0acfb840aa32c74179",
  "storageBucket": "studio-8543874103-a3a1a.firebasestorage.app",
  "apiKey": "AIzaSyDSLcc-kXsEzz5Ki2541Hs-aWkScPRgLkQ",
  "authDomain": "studio-8543874103-a3a1a.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "1083362696956"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
