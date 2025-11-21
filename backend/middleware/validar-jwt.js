const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

const validarJWT = async (req, res, next) => {
  const token = req.header('x-token');

  if (!token) {
    return res.status(401).json({
      success: false,
      msg: 'No hay token en la petición',
    });
  }

  try {
    const { uid } = jwt.verify(token, process.env.JWT_SECRET);
    
    // Buscar el usuario autenticado
    const usuario = await Usuario.findById(uid);

    // Verificar si el usuario existe
    if (!usuario) {
      return res.status(401).json({
        success: false,
        msg: 'Token no válido - usuario no existe',
      });
    }

    // Verificar si el usuario está activo
    if (!usuario.activo) {
      return res.status(401).json({
        success: false,
        msg: 'Token no válido - usuario inactivo',
      });
    }

    // Agregar el usuario al objeto de solicitud
    req.usuario = usuario;
    next();
  } catch (error) {
    console.log(error);
    res.status(401).json({
      success: false,
      msg: 'Token no válido',
    });
  }
};

module.exports = {
  validarJWT,
};
