const Visit = require('../models/visitModel');

exports.getAll = async (req, res) => {
  try {
    const { status, property, client } = req.query;
    let query = {};
    if (status) query.status = status;
    if (property) query.property = property;
    if (client) query.client = client;
    const visits = await Visit.find(query).sort({ scheduledDate: -1 });
    res.json(visits);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar visitas' });
  }
};

exports.getById = async (req, res) => {
  try {
    const visit = await Visit.findById(req.params.id);
    if (!visit) return res.status(404).json({ error: 'Visita não encontrada' });
    res.json(visit);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar visita' });
  }
};

exports.create = async (req, res) => {
  try {
    const visit = new Visit({ ...req.body, attendedBy: req.user?.id });
    const saved = await visit.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const visit = await Visit.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!visit) return res.status(404).json({ error: 'Visita não encontrada' });
    res.json(visit);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const visit = await Visit.findByIdAndDelete(req.params.id);
    if (!visit) return res.status(404).json({ error: 'Visita não encontrada' });
    res.json({ message: 'Visita removida com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover visita' });
  }
};
