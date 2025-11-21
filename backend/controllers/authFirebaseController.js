const jwt = require('jsonwebtoken');
const Usuario = require('../models/usuarioFirebase');

// @desc    Autenticar usuario y obtener token
// @route   POST /api/auth/login
// @access  Público
exports.autenticarUsuario = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Verificar si el usuario existe
    const usuario = await Usuario.obtenerPorEmail(email);

    if (!usuario) {
      return res.status(400).json({ msg: 'Credenciales no válidas' });
    }

    // Verificar contraseña
    const esContraseñaValida = await Usuario.compararPassword(
      password,
      usuario.password
    );
    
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
        
        // No devolver la contraseña en la respuesta
        const { password, ...usuarioSinPassword } = usuario;
        res.json({ 
          token,
          usuario: usuarioSinPassword
        });
      }
    );
  } catch (error) {
    console.error('Error en autenticación:', error);
    res.status(500).json({ msg: 'Error en el servidor', error: error.message });
  }
};

// @desc    Obtener usuario autenticado
// @route   GET /api/auth
// @access  Privado
exports.obtenerUsuarioAutenticado = async (req, res) => {
  try {
    const usuario = await Usuario.obtenerPorId(req.usuario.id);
    
    if (!usuario) {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }

    // No devolver la contraseña en la respuesta
    const { password, ...usuarioSinPassword } = usuario;
    res.json(usuarioSinPassword);
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    res.status(500).json({ msg: 'Error en el servidor', error: error.message });
  }
};

// @desc    Registrar un nuevo usuario
// @route   POST /api/auth/registro
// @access  Público
exports.registrarUsuario = async (req, res) => {
  const { nombre, email, password, rol = 'operativo' } = req.body;

  try {
    // Crear el usuario
    const usuario = await Usuario.crearUsuario({
      nombre,
      email,
      password,
      rol
    });

    // Generar token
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
        
        // No devolver la contraseña en la respuesta
        const { password, ...usuarioSinPassword } = usuario;
        res.status(201).json({ 
          token,
          usuario: usuarioSinPassword
        });
      }
    );
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ 
      msg: 'Error al registrar el usuario', 
      error: error.message 
    });
  }
};
