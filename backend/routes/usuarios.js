const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const auth = require('../middleware/auth');
const {
  obtenerUsuarios,
  obtenerUsuario,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario
} = require('../controllers/usuarioController');

// @route   GET api/usuarios
// @desc    Obtener todos los usuarios
// @access  Privado/Admin
router.get('/', [auth.verificarToken, auth.esAdmin], obtenerUsuarios);

// @route   GET api/usuarios/:id
// @desc    Obtener usuario por ID
// @access  Privado
router.get('/:id', [auth.verificarToken, auth.esAdmin], obtenerUsuario);

// @route   POST api/usuarios
// @desc    Crear un usuario
// @access  Privado/Admin
router.post(
  '/',
  [
    auth.verificarToken,
    auth.esAdmin,
    [
      check('nombre', 'El nombre es requerido').not().isEmpty(),
      check('email', 'Por favor incluye un email válido').isEmail(),
      check('password', 'Por favor ingresa una contraseña con 6 o más caracteres').isLength({ min: 6 })
    ]
  ],
  crearUsuario
);

// @route   PUT api/usuarios/:id
// @desc    Actualizar usuario
// @access  Privado/Admin
router.put(
  '/:id',
  [
    auth.verificarToken,
    auth.esAdmin,
    [
      check('nombre', 'El nombre es requerido').not().isEmpty(),
      check('email', 'Por favor incluye un email válido').isEmail(),
      check('rol', 'Rol no válido').isIn(['admin', 'administrativo', 'operativo'])
    ]
  ],
  actualizarUsuario
);

// @route   DELETE api/usuarios/:id
// @desc    Eliminar usuario
// @access  Privado/Admin
router.delete('/:id', [auth.verificarToken, auth.esAdmin], eliminarUsuario);

module.exports = router;
