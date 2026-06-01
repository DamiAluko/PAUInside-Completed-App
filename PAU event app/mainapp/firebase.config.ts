import { initializeApp, getApps } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyBjLlA1VXHAB4KHOkTvXBXAPj4NTGNOrs0",
  authDomain: "auth-app-59689.firebaseapp.com",
  projectId: "auth-app-59689",
  storageBucket: "auth-app-59689.firebasestorage.app",
  messagingSenderId: "1011424890797",
  appId: "1:1011424890797:web:d5a3de91a6bc0e374fdb24",
};

// Initialize Firebase
let app;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});

export const db = getFirestore(app);

export default app;
