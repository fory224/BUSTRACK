import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApps, initializeApp } from "firebase/app";
import { getReactNativePersistence, initializeAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA8lws9JbqVPDYn_rLfBWSdFWgIfDLyhrU",
  authDomain: "bustrack-c12b2.firebaseapp.com",
  projectId: "bustrack-c12b2",
  storageBucket: "bustrack-c12b2.firebasestorage.app",
  messagingSenderId: "98675453374",
  appId: "1:98675453374:web:8fd5b118731060dc6c5def",
};

const app =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

let auth: any;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (e) {
  const firebase = require("firebase/auth");
  auth = firebase.getAuth(app);
}

export { auth };
export const db = getFirestore(app);
