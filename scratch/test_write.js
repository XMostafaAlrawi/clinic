import { initializeApp } from 'firebase/app';
import { getDatabase, ref, set } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyDSW2nFlrENOtgV7zAAUP1X1hoyf_buEHM",
  authDomain: "dimo-8e459.firebaseapp.com",
  databaseURL: "https://dimo-8e459-default-rtdb.firebaseio.com",
  projectId: "dimo-8e459",
  storageBucket: "dimo-8e459.firebasestorage.app",
  messagingSenderId: "507669945909",
  appId: "1:507669945909:web:9ed4dc0ca1468ab2089b7c",
  measurementId: "G-9VVT6YSR4K"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

const userRef = ref(database, 'users/test_user_gmail_com');
set(userRef, {
  email: 'test_user@gmail.com',
  name: 'Test User',
  createdAt: Date.now()
})
.then(() => {
  console.log('SUCCESS: Write succeeded!');
  process.exit(0);
})
.catch((err) => {
  console.error('ERROR: Write failed:', err.message);
  process.exit(1);
});
