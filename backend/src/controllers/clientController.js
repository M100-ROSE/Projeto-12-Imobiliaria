const Client = require('../models/clientModel');
const { isValidObjectId, handleError } = require('../utils/http');

const CLIENT_FIELDS = [
  'name',
  'email',
  'phone',
  'document',
  'type',
  'status',
  'preferences',
  'assignedTo',
  'observations',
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
    const { status, type, assignedTo } = request.query || {};
    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;
    if (assignedTo) query.assignedTo = assignedTo;
    const clients = await Client.find(query).sort({ createdAt: -1 });
    return clients;
  } catch (error) {
    return handleError(reply, error, 'Erro ao listar clientes');
  }
};

exports.getById = async (request, reply) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: 'ID inválido' });
    }
    const client = await Client.findById(id);
    if (!client) return reply.code(404).send({ error: 'Cliente não encontrado' });
    return client;
  } catch (error) {
    return handleError(reply, error, 'Erro ao buscar cliente');
  }
};

exports.create = async (request, reply) => {
  try {
    const client = new Client({
      ...pick(request.body, CLIENT_FIELDS),
      assignedTo: request.user.id,
    });
    const saved = await client.save();
    return reply.code(201).send(saved);
  } catch (error) {
    return handleError(reply, error, 'Erro ao criar cliente');
  }
};

exports.update = async (request, reply) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: 'ID inválido' });
    }
    const client = await Client.findByIdAndUpdate(
      id,
      pick(request.body, CLIENT_FIELDS),
      { new: true, runValidators: true }
    );
    if (!client) return reply.code(404).send({ error: 'Cliente não encontrado' });
    return client;
  } catch (error) {
    return handleError(reply, error, 'Erro ao atualizar cliente');
  }
};

exports.remove = async (request, reply) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: 'ID inválido' });
    }
    const client = await Client.findByIdAndDelete(id);
    if (!client) return reply.code(404).send({ error: 'Cliente não encontrado' });
    return { message: 'Cliente removido com sucesso' };
  } catch (error) {
    return handleError(reply, error, 'Erro ao remover cliente');
  }
};
