const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const { 
  autenticarUsuario, 
  obtenerUsuarioAutenticado,
  registerUsuario
} = require('../controllers/authController');
const verificarToken = require('../middleware/auth').verificarToken;

// @route   POST api/auth/register
// @desc    Registrar un nuevo usuario
// @access  Público
router.post(
  '/register',
  [
    check('nombre', 'El nombre es requerido').not().isEmpty(),
    check('email', 'Por favor incluye un email válido').isEmail(),
    check('password', 'Por favor ingresa una contraseña con 6 o más caracteres').isLength({ min: 6 })
  ],
  registerUsuario
);

// @route   POST api/auth
// @desc    Autenticar usuario y obtener token
// @access  Público
router.post(
  '/',
  [
    check('email', 'Por favor incluye un email válido').isEmail(),
    check('password', 'La contraseña es requerida').exists()
  ],
  autenticarUsuario
);

// @route   GET api/auth
// @desc    Obtener usuario autenticado
// @access  Privado
router.get('/', verificarToken, obtenerUsuarioAutenticado);

module.exports = router;
