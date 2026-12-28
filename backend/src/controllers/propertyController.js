const Property = require('../models/propertyModel');
const { isValidObjectId, handleError, escapeRegExp } = require('../utils/http');

const PROPERTY_FIELDS = [
  'title',
  'description',
  'type',
  'status',
  'address',
  'bedrooms',
  'bathrooms',
  'suites',
  'parkingSpaces',
  'area',
  'salePrice',
  'rentPrice',
  'iptu',
  'condoFee',
  'features',
  'images',
  'owner',
  'active',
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
    const { status, type, city, active } = request.query || {};
    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;
    if (city) query['address.city'] = new RegExp(escapeRegExp(city), 'i');
    if (active !== undefined) query.active = active === 'true';
    const properties = await Property.find(query).sort({ createdAt: -1 });
    return properties;
  } catch (error) {
    return handleError(reply, error, 'Erro ao listar imóveis');
  }
};

exports.getById = async (request, reply) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: 'ID inválido' });
    }
    const property = await Property.findById(id);
    if (!property) return reply.code(404).send({ error: 'Imóvel não encontrado' });
    return property;
  } catch (error) {
    return handleError(reply, error, 'Erro ao buscar imóvel');
  }
};

exports.create = async (request, reply) => {
  try {
    const property = new Property({
      ...pick(request.body, PROPERTY_FIELDS),
      createdBy: request.user.id,
    });
    const saved = await property.save();
    return reply.code(201).send(saved);
  } catch (error) {
    return handleError(reply, error, 'Erro ao criar imóvel');
  }
};

exports.update = async (request, reply) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: 'ID inválido' });
    }
    const property = await Property.findByIdAndUpdate(
      id,
      pick(request.body, PROPERTY_FIELDS),
      { new: true, runValidators: true }
    );
    if (!property) return reply.code(404).send({ error: 'Imóvel não encontrado' });
    return property;
  } catch (error) {
    return handleError(reply, error, 'Erro ao atualizar imóvel');
  }
};

exports.remove = async (request, reply) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: 'ID inválido' });
    }
    const property = await Property.findByIdAndDelete(id);
    if (!property) return reply.code(404).send({ error: 'Imóvel não encontrado' });
    return { message: 'Imóvel removido com sucesso' };
  } catch (error) {
    return handleError(reply, error, 'Erro ao remover imóvel');
  }
};
