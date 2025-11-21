const jwt = require('jsonwebtoken');

// Middleware para verificar el token JWT
exports.verificarToken = (req, res, next) => {
  // Obtener el token del header
  const token = req.header('x-auth-token');

  // Verificar si no hay token
  if (!token) {
    return res.status(401).json({ msg: 'No hay token, permiso no válido' });
  }

  try {
    // Verificar el token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decoded.usuario;
    next();
  } catch (error) {
    res.status(401).json({ msg: 'Token no válido' });
  }
};

// Middleware para verificar rol de administrador
exports.esAdmin = (req, res, next) => {
  if (req.usuario.rol === 'admin') {
    next();
  } else {
    res.status(403).json({ msg: 'Acceso denegado - Se requieren privilegios de administrador' });
  }
};

// Middleware para verificar rol administrativo
exports.esAdministrativo = (req, res, next) => {
  if (req.usuario.rol === 'administrativo' || req.usuario.rol === 'admin') {
    next();
  } else {
    res.status(403).json({ msg: 'Acceso denegado - Se requieren privilegios administrativos' });
  }
};

// Middleware para verificar rol operativo
exports.esOperativo = (req, res, next) => {
  if (req.usuario.rol === 'operativo' || req.usuario.rol === 'admin') {
    next();
  } else {
    res.status(403).json({ msg: 'Acceso denegado - Se requieren privilegios operativos' });
  }
};
