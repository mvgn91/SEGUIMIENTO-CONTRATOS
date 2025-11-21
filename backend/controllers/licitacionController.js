const Licitacion = require('../models/Licitacion');
const { validationResult } = require('express-validator');

// @desc    Obtener todas las licitaciones
// @route   GET /api/licitaciones
// @access  Privado
exports.obtenerLicitaciones = async (req, res) => {
  try {
    const { estado, responsable, fechaInicio, fechaFin, search, page = 1, limit = 10 } = req.query;
    
    // Construir el objeto de consulta
    const query = {};
    
    // Filtrar por estado si se proporciona
    if (estado) {
      query.estado = estado;
    }
    
    // Filtrar por responsable (operativo o administrativo)
    if (responsable) {
      query.$or = [
        { responsableOperativo: responsable },
        { responsableAdmin: responsable }
      ];
    }
    
    // Filtrar por rango de fechas
    if (fechaInicio && fechaFin) {
      query['contrato.fechaInicio'] = {
        $gte: new Date(fechaInicio),
        $lte: new Date(fechaFin)
      };
    }
    
    // Búsqueda por texto (nombre de proyecto o número de contrato)
    if (search) {
      query.$text = { $search: search };
    }
    
    // Opciones de paginación
    const options = {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      sort: { 'contrato.fechaInicio': -1 },
      populate: [
        { path: 'responsableOperativo', select: 'nombre email' },
        { path: 'responsableAdmin', select: 'nombre email' },
        { path: 'creadoPor', select: 'nombre email' },
        { path: 'actualizadoPor', select: 'nombre email' }
      ]
    };
    
    // Ejecutar consulta con paginación
    const licitaciones = await Licitacion.paginate(query, options);
    
    res.json({
      success: true,
      count: licitaciones.totalDocs,
      pagination: {
        page: licitaciones.page,
        limit: licitaciones.limit,
        totalPages: licitaciones.totalPages,
        hasNextPage: licitaciones.hasNextPage,
        hasPrevPage: licitaciones.hasPrevPage
      },
      data: licitaciones.docs
    });
    
  } catch (error) {
    console.error('Error al obtener licitaciones:', error);
    res.status(500).json({ 
      success: false,
      msg: 'Error al obtener las licitaciones',
      error: error.message 
    });
  }
};

// @desc    Obtener una licitación por ID
// @route   GET /api/licitaciones/:id
// @access  Privado
exports.obtenerLicitacion = async (req, res) => {
  try {
    const licitacion = await Licitacion.findById(req.params.id)
      .populate('responsableOperativo', 'nombre email')
      .populate('responsableAdmin', 'nombre email')
      .populate('creadoPor', 'nombre email')
      .populate('actualizadoPor', 'nombre email');
    
    if (!licitacion) {
      return res.status(404).json({ 
        success: false, 
        msg: 'Licitación no encontrada' 
      });
    }
    
    res.json({ 
      success: true, 
      data: licitacion 
    });
    
  } catch (error) {
    console.error('Error al obtener la licitación:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ 
        success: false, 
        msg: 'Licitación no encontrada' 
      });
    }
    res.status(500).json({ 
      success: false, 
      msg: 'Error al obtener la licitación',
      error: error.message 
    });
  }
};

// @desc    Crear una nueva licitación
// @route   POST /api/licitaciones
// @access  Privado/Administrativo
exports.crearLicitacion = async (req, res) => {
  // Validar errores
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }
  
  try {
    // Verificar si ya existe una licitación con el mismo número de contrato
    const licitacionExistente = await Licitacion.findOne({ 
      'contrato.numero': req.body.contrato.numero 
    });
    
    if (licitacionExistente) {
      return res.status(400).json({
        success: false,
        msg: 'Ya existe una licitación con este número de contrato'
      });
    }
    
    // Crear la nueva licitación
    const nuevaLicitacion = new Licitacion({
      ...req.body,
      creadoPor: req.usuario.id,
      actualizadoPor: req.usuario.id
    });
    
    // Guardar en la base de datos
    const licitacion = await nuevaLicitacion.save();
    
    // Obtener la licitación con los datos poblados
    const licitacionConDatos = await Licitacion.findById(licitacion._id)
      .populate('responsableOperativo', 'nombre email')
      .populate('responsableAdmin', 'nombre email')
      .populate('creadoPor', 'nombre email')
      .populate('actualizadoPor', 'nombre email');
    
    res.status(201).json({
      success: true,
      msg: 'Licitación creada correctamente',
      data: licitacionConDatos
    });
    
  } catch (error) {
    console.error('Error al crear la licitación:', error);
    res.status(500).json({ 
      success: false, 
      msg: 'Error al crear la licitación',
      error: error.message 
    });
  }
};

// @desc    Actualizar una licitación
// @route   PUT /api/licitaciones/:id
// @access  Privado/Administrativo
exports.actualizarLicitacion = async (req, res) => {
  // Validar errores
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }
  
  try {
    // Verificar si la licitación existe
    let licitacion = await Licitacion.findById(req.params.id);
    
    if (!licitacion) {
      return res.status(404).json({ 
        success: false, 
        msg: 'Licitación no encontrada' 
      });
    }
    
    // Verificar si se está actualizando el número de contrato
    if (req.body.contrato && req.body.contrato.numero && 
        req.body.contrato.numero !== licitacion.contrato.numero) {
      
      // Verificar si ya existe otra licitación con el nuevo número de contrato
      const licitacionExistente = await Licitacion.findOne({ 
        'contrato.numero': req.body.contrato.numero,
        _id: { $ne: req.params.id }
      });
      
      if (licitacionExistente) {
        return res.status(400).json({
          success: false,
          msg: 'Ya existe otra licitación con este número de contrato'
        });
      }
    }
    
    // Actualizar la licitación
    const camposActualizar = {
      ...req.body,
      actualizadoPor: req.usuario.id,
      'contrato.archivos': req.body.contrato?.archivos || licitacion.contrato.archivos
    };
    
    licitacion = await Licitacion.findByIdAndUpdate(
      req.params.id, 
      { $set: camposActualizar },
      { new: true, runValidators: true }
    )
    .populate('responsableOperativo', 'nombre email')
    .populate('responsableAdmin', 'nombre email')
    .populate('creadoPor', 'nombre email')
    .populate('actualizadoPor', 'nombre email');
    
    res.json({
      success: true,
      msg: 'Licitación actualizada correctamente',
      data: licitacion
    });
    
  } catch (error) {
    console.error('Error al actualizar la licitación:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ 
        success: false, 
        msg: 'Licitación no encontrada' 
      });
    }
    res.status(500).json({ 
      success: false, 
      msg: 'Error al actualizar la licitación',
      error: error.message 
    });
  }
};

// @desc    Eliminar una licitación
// @route   DELETE /api/licitaciones/:id
// @access  Privado/Administrativo
exports.eliminarLicitacion = async (req, res) => {
  try {
    const licitacion = await Licitacion.findById(req.params.id);
    
    if (!licitacion) {
      return res.status(404).json({ 
        success: false, 
        msg: 'Licitación no encontrada' 
      });
    }
    
    // Verificar si la licitación ya está en progreso o finalizada
    if (['en_progreso', 'finalizada'].includes(licitacion.estado)) {
      return res.status(400).json({
        success: false,
        msg: 'No se puede eliminar una licitación que ya está en progreso o finalizada'
      });
    }
    
    // Eliminar la licitación
    await licitacion.remove();
    
    res.json({ 
      success: true, 
      msg: 'Licitación eliminada correctamente' 
    });
    
  } catch (error) {
    console.error('Error al eliminar la licitación:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ 
        success: false, 
        msg: 'Licitación no encontrada' 
      });
    }
    res.status(500).json({ 
      success: false, 
      msg: 'Error al eliminar la licitación',
      error: error.message 
    });
  }
};

// @desc    Cambiar el estado de una licitación
// @route   PUT /api/licitaciones/:id/estado
// @access  Privado/Administrativo
exports.cambiarEstadoLicitacion = async (req, res) => {
  try {
    const { estado } = req.body;
    const estadosPermitidos = ['activa', 'en_progreso', 'finalizada', 'cancelada'];
    
    // Validar el estado proporcionado
    if (!estado || !estadosPermitidos.includes(estado)) {
      return res.status(400).json({
        success: false,
        msg: `Estado no válido. Debe ser uno de: ${estadosPermitidos.join(', ')}`
      });
    }
    
    // Actualizar el estado de la licitación
    const licitacion = await Licitacion.findByIdAndUpdate(
      req.params.id,
      { 
        $set: { 
          estado,
          actualizadoPor: req.usuario.id
        } 
      },
      { new: true, runValidators: true }
    )
    .populate('responsableOperativo', 'nombre email')
    .populate('responsableAdmin', 'nombre email')
    .populate('creadoPor', 'nombre email')
    .populate('actualizadoPor', 'nombre email');
    
    if (!licitacion) {
      return res.status(404).json({ 
        success: false, 
        msg: 'Licitación no encontrada' 
      });
    }
    
    res.json({
      success: true,
      msg: `Estado de la licitación actualizado a: ${estado}`,
      data: licitacion
    });
    
  } catch (error) {
    console.error('Error al cambiar el estado de la licitación:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ 
        success: false, 
        msg: 'Licitación no encontrada' 
      });
    }
    res.status(500).json({ 
      success: false, 
      msg: 'Error al cambiar el estado de la licitación',
      error: error.message 
    });
  }
};
