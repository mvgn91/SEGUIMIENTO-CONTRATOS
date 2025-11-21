import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/FirebaseAuthContext';
import App from './App';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import './index.css';

// Importar la configuración de Firebase
import { auth } from './firebase/config';
import { onAuthStateChanged } from 'firebase/auth';

// Verificar el estado de autenticación al cargar la aplicación
onAuthStateChanged(auth, (user) => {
  console.log('Estado de autenticación:', user ? 'Usuario autenticado' : 'No autenticado');
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
