const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome completo é obrigatório'],
    trim: true,
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
  },
  phone: {
    type: String,
    required: [true, 'Telefone é obrigatório'],
    trim: true,
  },
  document: {
    type: String,
    trim: true,
  },
  type: {
    type: String,
    enum: ['comprador', 'locatario', 'vendedor', 'proprietario'],
    default: 'comprador',
  },
  status: {
    type: String,
    enum: ['lead', 'cliente', 'inativo'],
    default: 'lead',
  },
  preferences: {
    propertyTypes: [{ type: String, trim: true }],
    minPrice: { type: Number, min: 0 },
    maxPrice: { type: Number, min: 0 },
    city: { type: String, trim: true },
    minBedrooms: { type: Number, min: 0 },
    minBathrooms: { type: Number, min: 0 },
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  observations: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Client', clientSchema);
