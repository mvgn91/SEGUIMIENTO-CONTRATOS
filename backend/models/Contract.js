const mongoose = require('mongoose');

const contractSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  status: { 
    type: String, 
    required: true,
    enum: ['En progreso', 'Completado', 'Pendiente', 'Cancelado']
  },
  description: { type: String, required: true },
  client: { type: String, required: true },
  amount: { type: Number, required: true },
  progress: { type: Number, required: true, min: 0, max: 100 },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Contract', contractSchema);
