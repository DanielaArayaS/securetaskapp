// src/services/auth.ts
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged as firebaseOnAuthStateChanged, 
  User 
} from "firebase/auth";

// --------- Configuración de Firebase ---------
const firebaseConfig = {
  apiKey: "AIzaSyCpK4ZxQioABxn8v1PoktVXNsGppdsfsMo",
  authDomain: "tasksapp-65b8f.firebaseapp.com",
  projectId: "tasksapp-65b8f",
  storageBucket: "tasksapp-65b8f.appspot.com", //
  messagingSenderId: "347954879118",
  appId: "1:347954879118:web:d5897a5c67ec2a6c1ec7df",
  measurementId: "G-PS4TGYSZKR"
};

// --------- Inicializar Firebase ---------
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// --------- Función para login ---------
export const login = async (email: string, password: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user; // Retorna usuario logueado
  } catch (error) {
    console.error("Error login:", error);
    return null; // Retorna null si falla login
  }
};

// --------- Función para logout ---------
export const logout = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error logout:", error);
  }
};

// --------- Obtener usuario actual ---------
export const getCurrentUser = (): User | null => auth.currentUser;

// --------- Escuchar cambios de estado de autenticación ---------
export const onAuthStateChanged = (callback: (user: User | null) => void) => {
  return firebaseOnAuthStateChanged(auth, callback);
};
