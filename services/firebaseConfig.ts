import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDibpkuzUookkbMVIoHqe_rYu1umY1qF-4",
  authDomain: "data-b93ed.firebaseapp.com",
  databaseURL: "https://data-b93ed-default-rtdb.firebaseio.com",
  projectId: "data-b93ed",
  storageBucket: "data-b93ed.appspot.com",
  messagingSenderId: "218236841715",
  appId: "1:218236841715:web:40db92685356afaa701186"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Realtime Database and get a reference to the service
export const database = getDatabase(app);

export default app;
