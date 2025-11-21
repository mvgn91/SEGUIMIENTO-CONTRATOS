const mongoose = require('mongoose');

const LicitacionSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre del proyecto es requerido'],
    trim: true
  },
  cliente: {
    type: String,
    default: 'Vidanta',
    trim: true
  },
  ubicacion: {
    type: String,
    required: [true, 'La ubicación es requerida'],
    trim: true
  },
  contrato: {
    numero: {
      type: String,
      required: [true, 'El número de contrato es requerido'],
      trim: true,
      unique: true
    },
    archivos: [{
      type: String,
      trim: true
    }],
    monto: {
      type: Number,
      required: [true, 'El monto del contrato es requerido'],
      min: [0, 'El monto no puede ser negativo']
    },
    anticipo: {
      type: Number,
      default: 0,
      min: [0, 'El anticipo no puede ser negativo']
    },
    fechaInicio: {
      type: Date,
      required: [true, 'La fecha de inicio es requerida']
    },
    fechaTermino: {
      type: Date,
      required: [true, 'La fecha de término es requerida']
    }
  },
  responsableOperativo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'El responsable operativo es requerido']
  },
  responsableAdmin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: [true, 'El responsable administrativo es requerido']
  },
  estado: {
    type: String,
    enum: ['activa', 'en_progreso', 'finalizada', 'cancelada'],
    default: 'activa'
  },
  fechaCreacion: {
    type: Date,
    default: Date.now
  },
  fechaActualizacion: {
    type: Date,
    default: Date.now
  },
  creadoPor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  actualizadoPor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  }
});

// Middleware para actualizar la fecha de actualización antes de guardar
LicitacionSchema.pre('save', function(next) {
  this.fechaActualizacion = Date.now();
  next();
});

// Índices para búsquedas frecuentes
LicitacionSchema.index({ nombre: 'text', 'contrato.numero': 'text' });
LicitacionSchema.index({ estado: 1 });
LicitacionSchema.index({ 'contrato.fechaInicio': 1 });
LicitacionSchema.index({ 'contrato.fechaTermino': 1 });

module.exports = mongoose.model('Licitacion', LicitacionSchema);
