// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getDatabase, ref, set } from "firebase/database";// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA6V2oq2w9nzsrT2gZSQRzuE6AcGzcaRSs",
  authDomain: "latihan12-k1.firebaseapp.com",
  databaseURL: "https://latihan12-k1-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "latihan12-k1",
  storageBucket: "latihan12-k1.firebasestorage.app",
  messagingSenderId: "510215679760",
  appId: "1:510215679760:web:9dbb519be7cd34fce57f95"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// databaseApi.js
