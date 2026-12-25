const Property = require('../models/propertyModel');

exports.getAll = async (req, res) => {
  try {
    const { status, type, city, active } = req.query;
    let query = {};
    if (status) query.status = status;
    if (type) query.type = type;
    if (city) query['address.city'] = new RegExp(city, 'i');
    if (active !== undefined) query.active = active === 'true';
    const properties = await Property.find(query).sort({ createdAt: -1 });
    res.json(properties);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar imóveis' });
  }
};

exports.getById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ error: 'Imóvel não encontrado' });
    res.json(property);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar imóvel' });
  }
};

exports.create = async (req, res) => {
  try {
    const property = new Property({ ...req.body, createdBy: req.user?.id });
    const saved = await property.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const property = await Property.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!property) return res.status(404).json({ error: 'Imóvel não encontrado' });
    res.json(property);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const property = await Property.findByIdAndDelete(req.params.id);
    if (!property) return res.status(404).json({ error: 'Imóvel não encontrado' });
    res.json({ message: 'Imóvel removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover imóvel' });
  }
};
