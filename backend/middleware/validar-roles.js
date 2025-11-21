const { response } = require('express');

const esAdmin = (req, res = response, next) => {
  if (!req.usuario) {
    return res.status(500).json({
      success: false,
      msg: 'Se quiere verificar el rol sin validar el token primero',
    });
  }

  const { rol, nombre } = req.usuario;

  if (rol !== 'admin') {
    return res.status(403).json({
      success: false,
      msg: `${nombre} no es administrador - No tiene permisos para realizar esta acción`,
    });
  }

  next();
};

const esAdministrativo = (req, res = response, next) => {
  if (!req.usuario) {
    return res.status(500).json({
      success: false,
      msg: 'Se quiere verificar el rol sin validar el token primero',
    });
  }

  const { rol, nombre } = req.usuario;

  if (rol !== 'admin' && rol !== 'administrativo') {
    return res.status(403).json({
      success: false,
      msg: `${nombre} no tiene permisos de administrador/administrativo`,
    });
  }

  next();
};

module.exports = {
  esAdmin,
  esAdministrativo,
};
