// firebaseConfig.js (for Node.js server)

// Use CommonJS require syntax
const { initializeApp } = require("firebase/app"); // server-side only
const { getFirestore } = require("firebase/firestore");

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB7GsPidVrMAdf39ZsbeQr2iZXzAjbZIUY",
  authDomain: "edupresence-16c2a.firebaseapp.com",
  projectId: "edupresence-16c2a",
  storageBucket: "edupresence-16c2a.appspot.com",
  messagingSenderId: "899332232597",
  appId: "1:899332232597:web:55c4337c72bf0b9eba129c"
};

// Initialize Firebase App
const firebaseApp = initializeApp(firebaseConfig);

// Initialize Firestore database
const db = getFirestore(firebaseApp);

// Export Firestore db for use in server.js
module.exports = db;
