import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { auth, db } from '../config/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Registrar un nuevo usuario
  async function signup(email, password, nombre, rol = 'operativo') {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Actualizar perfil con nombre
      await updateProfile(userCredential.user, { displayName: nombre });
      
      // Crear documento de usuario en Firestore
      const userRef = doc(db, 'usuarios', userCredential.user.uid);
      await setDoc(userRef, {
        nombre,
        email,
        rol,
        activo: true,
        fechaCreacion: new Date()
      });
      
      return userCredential.user;
    } catch (error) {
      console.error("Error al registrar usuario:", error);
      throw error;
    }
  }

  // Iniciar sesión
  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  // Cerrar sesión
  function logout() {
    return signOut(auth);
  }

  // Actualizar perfil
  async function updateUserProfile(updates) {
    if (!auth.currentUser) return;
    
    try {
      // Actualizar en Firebase Auth
      if (updates.displayName || updates.photoURL) {
        await updateProfile(auth.currentUser, updates);
      }
      
      // Actualizar en Firestore
      const userRef = doc(db, 'usuarios', auth.currentUser.uid);
      const userData = { ...updates };
      delete userData.photoURL; // No guardar la URL de la foto en el documento del usuario
      
      await setDoc(userRef, userData, { merge: true });
      
      // Actualizar el estado actual
      setCurrentUser({
        ...currentUser,
        ...updates
      });
      
      return true;
    } catch (error) {
      console.error("Error al actualizar perfil:", error);
      throw error;
    }
  }

  // Obtener datos adicionales del usuario desde Firestore
  const fetchUserData = async (user) => {
    if (!user) return null;
    
    try {
      const userRef = doc(db, 'usuarios', user.uid);
      const docSnap = await getDoc(userRef);
      
      if (docSnap.exists()) {
        return {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || docSnap.data().nombre,
          ...docSnap.data()
        };
      }
      return null;
    } catch (error) {
      console.error("Error al obtener datos del usuario:", error);
      return null;
    }
  };

  // Efecto para manejar el estado de autenticación
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userData = await fetchUserData(user);
        setCurrentUser(userData);
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });

    // Limpiar suscripción
    return () => unsubscribe();
  }, []);

  const value = {
    currentUser,
    signup,
    login,
    logout,
    updateUserProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
