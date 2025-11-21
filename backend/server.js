require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const connectDB = require('./config/db');

// Inicializar la aplicación Express
const app = express();

// Conectar a la base de datos
connectDB();

// Middlewares
app.use(express.json({ extended: false }));
app.use(cors());

// Logging en desarrollo
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Rutas de la API
app.use('/api/usuarios', require('./routes/usuarios'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/licitaciones', require('./routes/licitaciones'));
app.use('/api/contratos', require('./routes/contracts'));

// Servir archivos estáticos en producción
if (process.env.NODE_ENV === 'production') {
  // Establecer carpeta estática
  app.use(express.static('client/build'));

  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, 'client', 'build', 'index.html'));
  });
} else {
  // Ruta de bienvenida en desarrollo
  app.get('/', (req, res) => {
    res.json({
      msg: 'API de Gestión de Licitaciones - Pietra Fina',
      entorno: 'development',
      version: '1.0.0',
      rutas: {
        auth: {
          login: 'POST /api/auth',
          usuarioActual: 'GET /api/auth'
        },
        usuarios: {
          obtenerTodos: 'GET /api/usuarios',
          crear: 'POST /api/usuarios',
          obtenerUno: 'GET /api/usuarios/:id',
          actualizar: 'PUT /api/usuarios/:id',
          eliminar: 'DELETE /api/usuarios/:id'
        },
        licitaciones: {
          obtenerTodas: 'GET /api/licitaciones',
          crear: 'POST /api/licitaciones',
          obtenerUna: 'GET /api/licitaciones/:id',
          actualizar: 'PUT /api/licitaciones/:id',
          eliminar: 'DELETE /api/licitaciones/:id',
          cambiarEstado: 'PUT /api/licitaciones/:id/estado'
        }
      }
    });
  });
}

// Manejo de errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  // Verificar si el error es de validación
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(({ message }) => ({
      msg: message,
      type: 'validation'
    }));
    
    return res.status(400).json({
      success: false,
      errors
    });
  }
  
  // Manejar errores de JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      msg: 'Token no válido',
      error: err.message
    });
  }
  
  // Manejar errores de expiración del token
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      msg: 'Token expirado',
      error: err.message
    });
  }
  
  // Error por defecto
  res.status(500).json({
    success: false,
    msg: 'Error en el servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Error interno del servidor'
  });
});

// Configuración del puerto
const PORT = process.env.PORT || 5000;

// Iniciar servidor
const server = app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en el puerto ${PORT}`);
  console.log(`Entorno: ${process.env.NODE_ENV || 'development'}`);
});

// Manejar errores no capturados
process.on('unhandledRejection', (err, promise) => {
  console.error(`Error: ${err.message}`);
  // Cerrar el servidor y salir del proceso
  server.close(() => process.exit(1));
});
