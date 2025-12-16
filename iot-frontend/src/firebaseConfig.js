// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore"; // <--- 1. Import Firestore

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD1ElBzk7YrLAarnGCrY3R9-wyzJxApupA",
  authDomain: "nodemcu-project-2c123.firebaseapp.com",
  projectId: "nodemcu-project-2c123",
  storageBucket: "nodemcu-project-2c123.firebasestorage.app",
  messagingSenderId: "937682087462",
  appId: "1:937682087462:web:f22fa418a8b0a3dc0200e7",
  measurementId: "G-EQQZLEF7DQ"
};

// Initialize Firebase
// 2. Add 'export' to these variables so other files can use them
export const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);

// 3. Initialize and export the database (db)
export const db = getFirestore(app);