const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Título do imóvel é obrigatório'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  type: {
    type: String,
    enum: ['casa', 'apartamento', 'sobrado', 'lote', 'sala_comercial', 'loja', 'outro'],
    default: 'outro',
  },
  status: {
    type: String,
    enum: ['disponivel', 'alugado', 'vendido', 'reservado', 'manutencao'],
    default: 'disponivel',
  },
  address: {
    street: { type: String, trim: true },
    number: { type: String, trim: true },
    complement: { type: String, trim: true },
    neighborhood: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true, uppercase: true },
    zip: { type: String, trim: true },
  },
  bedrooms: {
    type: Number,
    default: 0,
    min: [0, 'Quartos não podem ser negativos'],
  },
  bathrooms: {
    type: Number,
    default: 0,
    min: [0, 'Banheiros não podem ser negativos'],
  },
  suites: {
    type: Number,
    default: 0,
    min: 0,
  },
  parkingSpaces: {
    type: Number,
    default: 0,
    min: 0,
  },
  area: {
    type: Number,
    min: [0, 'Área não pode ser negativa'],
  },
  salePrice: {
    type: Number,
    min: [0, 'Preço de venda não pode ser negativo'],
  },
  rentPrice: {
    type: Number,
    min: [0, 'Preço de aluguel não pode ser negativo'],
  },
  iptu: {
    type: Number,
    min: 0,
  },
  condoFee: {
    type: Number,
    min: 0,
  },
  features: [{
    type: String,
    trim: true,
  }],
  images: [{
    type: String,
    trim: true,
  }],
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  active: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Property', propertySchema);
