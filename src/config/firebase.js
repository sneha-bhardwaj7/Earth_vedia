// src/config/firebase.js
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from 'firebase/firestore';
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth"; // Add this import

const firebaseConfig = {
  apiKey: "AIzaSyA6NNfHD68ugVNi8I9XV3EDH8M9B_7EHFE",
  authDomain: "vankyaatech.firebaseapp.com",
  projectId: "vankyaatech",
  storageBucket: "vankyaatech.firebasestorage.app",
  messagingSenderId: "727367082597",
  appId: "1:727367082597:web:1232f3807cbaa303f31c8c",
  measurementId: "G-DFRE9Z6FJH"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app); // Initialize auth

export { app, db, storage, auth }; // Add auth to exports