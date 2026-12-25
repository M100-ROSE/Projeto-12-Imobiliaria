const mongoose = require('mongoose');

const contractSchema = new mongoose.Schema({
  property: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: [true, 'Imóvel é obrigatório'],
  },
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: [true, 'Cliente é obrigatório'],
  },
  type: {
    type: String,
    enum: ['aluguel', 'compra'],
    required: [true, 'Tipo do contrato é obrigatório'],
  },
  startDate: {
    type: Date,
    required: [true, 'Data de início é obrigatória'],
  },
  endDate: {
    type: Date,
  },
  value: {
    type: Number,
    required: [true, 'Valor é obrigatório'],
    min: [0, 'Valor não pode ser negativo'],
  },
  dueDay: {
    type: Number,
    min: 1,
    max: 31,
    default: 5,
  },
  deposit: {
    type: Number,
    min: 0,
    default: 0,
  },
  status: {
    type: String,
    enum: ['ativo', 'encerrado', 'cancelado', 'atrasado'],
    default: 'ativo',
  },
  signedAt: {
    type: Date,
  },
  terminatedAt: {
    type: Date,
  },
  documents: [{
    type: String,
    trim: true,
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Contract', contractSchema);
