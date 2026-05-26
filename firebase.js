// ============================================
// Firebase Configuration & Initialization
// ============================================
// This file sets up Firebase for the whole project.
// It exports 'auth' and 'db' so other files
// can use them to sign in, sign up, and store data.
// ============================================

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// ============================================
// Firebase Configuration
// ============================================
// HOW TO SET UP YOUR FIREBASE PROJECT:
// 1. Go to https://console.firebase.google.com
// 2. Click "Create a project" (or select existing)
// 3. Once ready, click the web icon (</>) to add a web app
// 4. Register the app (nickname: "vt-seva-atlanta-summer-camp")
// 5. Copy the firebaseConfig values shown
// 6. Paste each value below, replacing "PASTE_HERE"
// ============================================
const firebaseConfig = {
  apiKey: "AIzaSyDqznpMRNDlZt_J9E_C7QbaMNHIWWdEJ1A",
  authDomain: "vt-seva-summer-camp.firebaseapp.com",
  projectId: "vt-seva-summer-camp",
  storageBucket: "vt-seva-summer-camp.firebasestorage.app",
  messagingSenderId: "503181099178",
  appId: "1:503181099178:web:0a3f5229d9aaee548b10d3"
};

// Initialize the Firebase app
const app = initializeApp(firebaseConfig);

// Get the Auth service (used for admin login)
const auth = getAuth(app);

// Get the Firestore database (used to store signups)
const db = getFirestore(app);

// Export so other JS files can import these
export { auth, db };
