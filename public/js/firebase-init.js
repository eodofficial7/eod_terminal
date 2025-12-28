// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDLtCaHQLy-6FrNRCM7gWAU80e5ytRTD04",
  authDomain: "eodcc-c5e26.firebaseapp.com",
  projectId: "eodcc-c5e26",
  storageBucket: "eodcc-c5e26.firebasestorage.app",
  messagingSenderId: "173948086492",
  appId: "1:173948086492:web:cb902b4eab2df30a6e2c19",
  measurementId: "G-EGXH80Z4VD"
};

// Initialize Firebase
const app = firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

console.log("Firebase Initialized.");