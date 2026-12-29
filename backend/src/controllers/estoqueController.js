const Inventory = require('../models/inventoryModel');
const { isValidObjectId, handleError } = require('../utils/http');

const INVENTORY_FIELDS = [
  'name',
  'sku',
  'quantity',
  'minQuantity',
  'maxQuantity',
  'unit',
  'category',
  'price',
  'supplier',
  'status',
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
    const { category, lowStock } = request.query || {};
    const query = {};
    if (category) query.category = category;

    const inventories = await Inventory.find(query).sort({ name: 1 });
    const filtered = lowStock === 'true'
      ? inventories.filter((item) => item.quantity <= item.minQuantity)
      : inventories;
    return filtered;
  } catch (error) {
    return handleError(reply, error, 'Erro ao listar itens');
  }
};

exports.getById = async (request, reply) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: 'ID inválido' });
    }
    const item = await Inventory.findById(id);
    if (!item) {
      return reply.code(404).send({ error: 'Item não encontrado' });
    }
    return item;
  } catch (error) {
    return handleError(reply, error, 'Erro ao buscar item');
  }
};

exports.create = async (request, reply) => {
  try {
    const item = new Inventory(pick(request.body, INVENTORY_FIELDS));
    const saved = await item.save();
    return reply.code(201).send(saved);
  } catch (error) {
    return handleError(reply, error, 'Erro ao criar item');
  }
};

exports.update = async (request, reply) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: 'ID inválido' });
    }
    const item = await Inventory.findByIdAndUpdate(
      id,
      pick(request.body, INVENTORY_FIELDS),
      { new: true, runValidators: true }
    );
    if (!item) {
      return reply.code(404).send({ error: 'Item não encontrado' });
    }
    return item;
  } catch (error) {
    return handleError(reply, error, 'Erro ao atualizar item');
  }
};

exports.remove = async (request, reply) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: 'ID inválido' });
    }
    const item = await Inventory.findByIdAndDelete(id);
    if (!item) {
      return reply.code(404).send({ error: 'Item não encontrado' });
    }
    return { message: 'Item removido com sucesso' };
  } catch (error) {
    return handleError(reply, error, 'Erro ao remover item');
  }
};

exports.updateStock = async (request, reply) => {
  try {
    const { id } = request.params;
    if (!isValidObjectId(id)) {
      return reply.code(400).send({ error: 'ID inválido' });
    }
    const { quantity } = request.body || {};
    if (quantity === undefined || quantity === null || quantity === '') {
      return reply.code(400).send({ error: 'Quantidade é obrigatória' });
    }
    const numericQuantity = Number(quantity);
    if (!Number.isFinite(numericQuantity) || numericQuantity < 0) {
      return reply.code(400).send({ error: 'Quantidade deve ser um número não negativo' });
    }

    const item = await Inventory.findById(id);
    if (!item) {
      return reply.code(404).send({ error: 'Item não encontrado' });
    }

    item.quantity = numericQuantity;
    item.lastStockUpdate = new Date();
    const saved = await item.save();
    return saved;
  } catch (error) {
    return handleError(reply, error, 'Erro ao atualizar estoque');
  }
};
