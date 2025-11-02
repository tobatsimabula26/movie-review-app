const { initializeApp } = require('firebase/app');
const { getFirestore } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyCgTpnrMmv0v_aydDXPa0lHML4moh6kLYI",
  authDomain: "movie-app-17906.firebaseapp.com",
  projectId: "movie-app-17906",
  storageBucket: "movie-app-17906.firebasestorage.app",
  messagingSenderId: "1085496489323",
  appId: "1:1085496489323:web:6d83e8ced4bba320c5082e"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

module.exports = db;