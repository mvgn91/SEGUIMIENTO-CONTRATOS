const { check } = require('express-validator');
const mongoose = require('mongoose');

// Validación para crear/actualizar una licitación
const validarLicitacion = [
  check('nombre', 'El nombre del proyecto es requerido').not().isEmpty().trim(),
  check('ubicacion', 'La ubicación es requerida').not().isEmpty().trim(),
  check('contrato.numero', 'El número de contrato es requerido').not().isEmpty().trim(),
  check('contrato.monto', 'El monto del contrato es requerido y debe ser un número válido')
    .isNumeric()
    .isFloat({ min: 0 })
    .withMessage('El monto no puede ser negativo'),
  check('contrato.anticipo', 'El anticipo debe ser un número válido')
    .optional({ checkFalsy: true })
    .isNumeric()
    .isFloat({ min: 0 })
    .withMessage('El anticipo no puede ser negativo'),
  check('contrato.fechaInicio', 'La fecha de inicio es requerida y debe ser una fecha válida')
    .isISO8601()
    .toDate(),
  check('contrato.fechaTermino', 'La fecha de término es requerida y debe ser una fecha válida')
    .isISO8601()
    .toDate()
    .custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body.contrato.fechaInicio)) {
        throw new Error('La fecha de término debe ser posterior a la fecha de inicio');
      }
      return true;
    }),
  check('responsableOperativo', 'El responsable operativo es requerido')
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage('ID de responsable operativo no válido'),
  check('responsableAdmin', 'El responsable administrativo es requerido')
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage('ID de responsable administrativo no válido'),
  check('estado')
    .optional()
    .isIn(['activa', 'en_progreso', 'finalizada', 'cancelada'])
    .withMessage('Estado no válido')
];

// Validación para cambiar el estado de una licitación
const validarCambioEstado = [
  check('estado', 'El nuevo estado es requerido')
    .isIn(['activa', 'en_progreso', 'finalizada', 'cancelada'])
    .withMessage('Estado no válido')
];

module.exports = {
  validarLicitacion,
  validarCambioEstado
};
