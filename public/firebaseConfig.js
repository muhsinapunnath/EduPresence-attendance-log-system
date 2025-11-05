// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB7GsPidVrMAdf39ZsbeQr2iZXzAjbZIUY",
  authDomain: "edupresence-16c2a.firebaseapp.com",
  projectId: "edupresence-16c2a",
  storageBucket: "edupresence-16c2a.firebasestorage.app",
  messagingSenderId: "899332232597",
  appId: "1:899332232597:web:55c4337c72bf0b9eba129c",
  measurementId: "G-ZL2MDH2916"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);