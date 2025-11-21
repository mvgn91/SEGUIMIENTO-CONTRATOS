import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getAnalytics } from 'firebase/analytics';
import { getStorage } from 'firebase/storage';

// Configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDrubyPcSsBBAfGbiRzuHGRty8CYlBFzz4",
  authDomain: "pflicitacion.firebaseapp.com",
  projectId: "pflicitacion",
  storageBucket: "pflicitacion.firebasestorage.app",
  messagingSenderId: "411130349634",
  appId: "1:411130349634:web:c583ae73f4764f9f0305db",
  measurementId: "G-71YN4J6LMW"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar servicios
const db = getFirestore(app);
const auth = getAuth(app);
const analytics = getAnalytics(app);
const storage = getStorage(app);

export { db, auth, analytics, storage };
