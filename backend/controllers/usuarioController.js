const Usuario = require('../models/Usuario');

// @desc    Obtener todos los usuarios
// @route   GET /api/usuarios
// @access  Privado/Admin
exports.obtenerUsuarios = async (req, res) => {
  try {
    const usuarios = await Usuario.find().select('-password');
    res.json(usuarios);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Error del servidor');
  }
};

// @desc    Obtener usuario por ID
// @route   GET /api/usuarios/:id
// @access  Privado
exports.obtenerUsuario = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id).select('-password');

    if (!usuario) {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }

    res.json(usuario);
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }
    res.status(500).send('Error del servidor');
  }
};

// @desc    Crear usuario
// @route   POST /api/usuarios
// @access  Privado/Admin
exports.crearUsuario = async (req, res) => {
  const { nombre, email, password, rol } = req.body;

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
      rol: rol || 'operativo'
    });

    // Guardar usuario en la base de datos
    await usuario.save();

    // Devolver el token
    const payload = {
      usuario: {
        id: usuario.id,
        rol: usuario.rol
      }
    };

    res.status(201).json({ msg: 'Usuario creado correctamente' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Error del servidor');
  }
};

// @desc    Actualizar usuario
// @route   PUT /api/usuarios/:id
// @access  Privado/Admin
exports.actualizarUsuario = async (req, res) => {
  const { nombre, email, rol, activo } = req.body;
  
  // Construir objeto de campos
  const camposUsuario = {};
  if (nombre) camposUsuario.nombre = nombre;
  if (email) camposUsuario.email = email;
  if (rol) camposUsuario.rol = rol;
  if (typeof activo === 'boolean') camposUsuario.activo = activo;

  try {
    let usuario = await Usuario.findById(req.params.id);

    if (!usuario) {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }

    // Verificar que el usuario no esté actualizando a otro email existente
    if (email && email !== usuario.email) {
      const existeEmail = await Usuario.findOne({ email });
      if (existeEmail) {
        return res.status(400).json({ msg: 'El correo electrónico ya está en uso' });
      }
    }

    usuario = await Usuario.findByIdAndUpdate(
      req.params.id,
      { $set: camposUsuario },
      { new: true }
    ).select('-password');

    res.json(usuario);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Error del servidor');
  }
};

// @desc    Eliminar usuario
// @route   DELETE /api/usuarios/:id
// @access  Privado/Admin
exports.eliminarUsuario = async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.params.id);

    if (!usuario) {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }

    await usuario.remove();

    res.json({ msg: 'Usuario eliminado' });
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }
    res.status(500).send('Error del servidor');
  }
};
