import { initializeApp } from 'firebase/app';
import { getDatabase, ref, push, onValue, serverTimestamp, set, get, update, remove } from 'firebase/database';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyAR6j9xsBq2KqnVvD-XjtPENUGddh5Ha38",
  authDomain: "clinic-f5b33.firebaseapp.com",
  databaseURL: "https://clinic-f5b33-default-rtdb.firebaseio.com",
  projectId: "clinic-f5b33",
  storageBucket: "clinic-f5b33.firebasestorage.app",
  messagingSenderId: "787409318811",
  appId: "1:787409318811:web:be6363e762b8ef6354673e",
  measurementId: "G-JB89YRWNM1"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { database, auth, googleProvider, signInWithPopup, ref, push, onValue, serverTimestamp, set, get, update, remove };
