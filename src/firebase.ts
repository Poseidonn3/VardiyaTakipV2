import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDtLFMWAIOK053TiPzIXGgnPJOfGmSRClc",
  authDomain: "titanium-sandbox-0r6mz.firebaseapp.com",
  projectId: "titanium-sandbox-0r6mz",
  storageBucket: "titanium-sandbox-0r6mz.firebasestorage.app",
  messagingSenderId: "780508072671",
  appId: "1:780508072671:web:31e8f48283a15f5bd7f76a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with the specific database ID
const db = getFirestore(app, "ai-studio-23baaefe-88fa-4a4c-b5b1-d77ae1540e1e");

export { db };
