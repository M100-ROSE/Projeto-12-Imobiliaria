const Visit = require('../models/visitModel');
const { isValidObjectId, handleError } = require('../utils/http');

const VISIT_FIELDS = [
  'property',
  'client',
  'scheduledDate',
  'status',
  'attendedBy',
  'notes',
  'feedback',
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
    const { status, property, client } = request.query || {};
    const query = {};
    if (status) query.status = status;
    if (property) query.property = property;
    if (client) query.client = client;
    const visits = await Visit.find(query)
      .populate('property', 'title address')
      .populate('client', 'name email phone')
      .sort({ scheduledDate: -1 });
    return visits;
  } catch (error) {
    return handleError(reply, error, 'Erro ao listar visitas');
  }
};

exports.getById = async (request, reply) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: 'ID inválido' });
    }
    const visit = await Visit.findById(id)
      .populate('property', 'title address')
      .populate('client', 'name email phone');
    if (!visit) return reply.code(404).send({ error: 'Visita não encontrada' });
    return visit;
  } catch (error) {
    return handleError(reply, error, 'Erro ao buscar visita');
  }
};

exports.create = async (request, reply) => {
  try {
    const visit = new Visit({
      ...pick(request.body, VISIT_FIELDS),
      attendedBy: request.user.id,
    });
    const saved = await visit.save();
    return reply.code(201).send(saved);
  } catch (error) {
    return handleError(reply, error, 'Erro ao criar visita');
  }
};

exports.update = async (request, reply) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: 'ID inválido' });
    }
    const visit = await Visit.findByIdAndUpdate(
      id,
      pick(request.body, VISIT_FIELDS),
      { new: true, runValidators: true }
    );
    if (!visit) return reply.code(404).send({ error: 'Visita não encontrada' });
    return visit;
  } catch (error) {
    return handleError(reply, error, 'Erro ao atualizar visita');
  }
};

exports.remove = async (request, reply) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: 'ID inválido' });
    }
    const visit = await Visit.findByIdAndDelete(id);
    if (!visit) return reply.code(404).send({ error: 'Visita não encontrada' });
    return { message: 'Visita removida com sucesso' };
  } catch (error) {
    return handleError(reply, error, 'Erro ao remover visita');
  }
};
