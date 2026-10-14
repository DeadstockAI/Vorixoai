import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA-a5gjmAXAaHLidx7abYtaVnBU7a-ezXE",
  authDomain: "vorixo-ai.firebaseapp.com",
  projectId: "vorixo-ai",
  storageBucket: "vorixo-ai.firebasestorage.app",
  messagingSenderId: "644679515419",
  appId: "1:644679515419:web:a920f7cf09568bba53e7be",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
