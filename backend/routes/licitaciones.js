const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const { validarCampos } = require('../middleware/validar-campos');
const { validarJWT } = require('../middleware/validar-jwt');
const { esAdmin, esAdministrativo } = require('../middleware/validar-roles');
const { 
  obtenerLicitaciones, 
  obtenerLicitacion, 
  crearLicitacion, 
  actualizarLicitacion, 
  eliminarLicitacion,
  cambiarEstadoLicitacion 
} = require('../controllers/licitacionController');
const { validarLicitacion, validarCambioEstado } = require('../middleware/validators/licitacionValidator');

// Aplicar middleware de autenticación a todas las rutas
router.use(validarJWT);

// @route   GET /api/licitaciones
// @desc    Obtener todas las licitaciones
// @access  Privado
router.get('/', obtenerLicitaciones);

// @route   GET /api/licitaciones/:id
// @desc    Obtener una licitación por ID
// @access  Privado
router.get('/:id', obtenerLicitacion);

// @route   POST /api/licitaciones
// @desc    Crear una nueva licitación
// @access  Privado/Administrativo
router.post(
  '/',
  [
    esAdministrativo,
    ...validarLicitacion,
    validarCampos
  ],
  crearLicitacion
);

// @route   PUT /api/licitaciones/:id
// @desc    Actualizar una licitación existente
// @access  Privado/Administrativo
router.put(
  '/:id',
  [
    esAdministrativo,
    ...validarLicitacion,
    validarCampos
  ],
  actualizarLicitacion
);

// @route   DELETE /api/licitaciones/:id
// @desc    Eliminar una licitación
// @access  Privado/Administrativo
router.delete(
  '/:id',
  esAdministrativo,
  eliminarLicitacion
);

// @route   PUT /api/licitaciones/:id/estado
// @desc    Cambiar el estado de una licitación
// @access  Privado/Administrativo
router.put(
  '/:id/estado',
  [
    esAdministrativo,
    ...validarCambioEstado,
    validarCampos
  ],
  cambiarEstadoLicitacion
);

module.exports = router;
