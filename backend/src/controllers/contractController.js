const Contract = require('../models/contractModel');
const { isValidObjectId, handleError } = require('../utils/http');

const CONTRACT_FIELDS = [
  'property',
  'client',
  'type',
  'startDate',
  'endDate',
  'value',
  'dueDay',
  'deposit',
  'status',
  'signedAt',
  'terminatedAt',
  'documents',
];

function pick(source, fields) {
  const result = {};
  fields.forEach((field) => {
    if (source && source[field] !== undefined) {
      result[field] = source[field];
    }
  });
  return result;
}

exports.getAll = async (request, reply) => {
  try {
    const { status, type } = request.query || {};
    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;
    const contracts = await Contract.find(query)
      .populate('property', 'title address')
      .populate('client', 'name email phone')
      .sort({ createdAt: -1 });
    return contracts;
  } catch (error) {
    return handleError(reply, error, 'Erro ao listar contratos');
  }
};

exports.getById = async (request, reply) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: 'ID inválido' });
    }
    const contract = await Contract.findById(id)
      .populate('property', 'title address')
      .populate('client', 'name email phone');
    if (!contract) return reply.code(404).send({ error: 'Contrato não encontrado' });
    return contract;
  } catch (error) {
    return handleError(reply, error, 'Erro ao buscar contrato');
  }
};

exports.create = async (request, reply) => {
  try {
    const contract = new Contract({
      ...pick(request.body, CONTRACT_FIELDS),
      createdBy: request.user.id,
    });
    const saved = await contract.save();
    return reply.code(201).send(saved);
  } catch (error) {
    return handleError(reply, error, 'Erro ao criar contrato');
  }
};

exports.update = async (request, reply) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: 'ID inválido' });
    }
    const contract = await Contract.findByIdAndUpdate(
      id,
      pick(request.body, CONTRACT_FIELDS),
      { new: true, runValidators: true }
    );
    if (!contract) return reply.code(404).send({ error: 'Contrato não encontrado' });
    return contract;
  } catch (error) {
    return handleError(reply, error, 'Erro ao atualizar contrato');
  }
};

exports.remove = async (request, reply) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: 'ID inválido' });
    }
    const contract = await Contract.findByIdAndDelete(id);
    if (!contract) return reply.code(404).send({ error: 'Contrato não encontrado' });
    return { message: 'Contrato removido com sucesso' };
  } catch (error) {
    return handleError(reply, error, 'Erro ao remover contrato');
  }
};
