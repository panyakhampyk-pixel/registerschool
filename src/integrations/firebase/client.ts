
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyADb-emmjl8q4ki56-u4XBP4OCZA1E8s2w",
    authDomain: "register-d92f3.firebaseapp.com",
    projectId: "register-d92f3",
    storageBucket: "register-d92f3.firebasestorage.app",
    messagingSenderId: "693757352198",
    appId: "1:693757352198:web:5418a78c20e8071473e687",
    measurementId: "G-GYGZK68YSD"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

export { db, app, analytics };
