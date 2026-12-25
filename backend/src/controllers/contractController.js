const Contract = require('../models/contractModel');

exports.getAll = async (req, res) => {
  try {
    const { status, type } = req.query;
    let query = {};
    if (status) query.status = status;
    if (type) query.type = type;
    const contracts = await Contract.find(query).sort({ createdAt: -1 });
    res.json(contracts);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar contratos' });
  }
};

exports.getById = async (req, res) => {
  try {
    const contract = await Contract.findById(req.params.id);
    if (!contract) return res.status(404).json({ error: 'Contrato não encontrado' });
    res.json(contract);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar contrato' });
  }
};

exports.create = async (req, res) => {
  try {
    const contract = new Contract({ ...req.body, createdBy: req.user?.id });
    const saved = await contract.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const contract = await Contract.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!contract) return res.status(404).json({ error: 'Contrato não encontrado' });
    res.json(contract);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const contract = await Contract.findByIdAndDelete(req.params.id);
    if (!contract) return res.status(404).json({ error: 'Contrato não encontrado' });
    res.json({ message: 'Contrato removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover contrato' });
  }
};
