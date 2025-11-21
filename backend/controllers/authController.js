const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

// @desc    Registrar un nuevo usuario
// @route   POST /api/auth/register
// @access  Público
exports.registerUsuario = async (req, res) => {
  const { nombre, email, password, telefono, rol, firebaseUid } = req.body;

  try {
    // Verificar si el usuario ya existe
    let usuario = await Usuario.findOne({ email });

    if (usuario) {
      return res.status(400).json({ msg: 'El usuario ya existe' });
    }

    // Crear nuevo usuario
    usuario = new Usuario({
      nombre,
      email,
      password,
      telefono,
      rol: rol || 'operativo',
      firebaseUid
    });

    // Guardar usuario en la base de datos
    await usuario.save();

    res.status(201).json({ msg: 'Usuario creado correctamente' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Error del servidor');
  }
};

// @desc    Autenticar usuario y obtener token
// @route   POST /api/auth/login
// @access  Público
exports.autenticarUsuario = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Verificar si el usuario existe
    const usuario = await Usuario.findOne({ email }).select('+password');

    if (!usuario) {
      return res.status(400).json({ msg: 'Credenciales no válidas' });
    }

    // Verificar contraseña
    const esContraseñaValida = await usuario.compararPassword(password);
    if (!esContraseñaValida) {
      return res.status(400).json({ msg: 'Credenciales no válidas' });
    }

    // Verificar si el usuario está activo
    if (!usuario.activo) {
      return res.status(400).json({ msg: 'Usuario inactivo' });
    }

    // Crear y firmar el JWT
    const payload = {
      usuario: {
        id: usuario.id,
        rol: usuario.rol
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '5h' },
      (error, token) => {
        if (error) throw error;
        res.json({ token });
      }
    );
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Error en el servidor');
  }
};

// @desc    Obtener usuario autenticado
// @route   GET /api/auth
// @access  Privado
exports.obtenerUsuarioAutenticado = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.usuario.id).select('-password');
    res.json(usuario);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Error en el servidor');
  }
};
