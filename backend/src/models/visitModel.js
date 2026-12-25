const mongoose = require('mongoose');

const visitSchema = new mongoose.Schema({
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
  scheduledDate: {
    type: Date,
    required: [true, 'Data agendada é obrigatória'],
  },
  status: {
    type: String,
    enum: ['agendada', 'realizada', 'cancelada', 'nao_compareceu'],
    default: 'agendada',
  },
  attendedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  notes: {
    type: String,
    trim: true,
  },
  feedback: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Visit', visitSchema);
