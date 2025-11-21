const Contract = require('../models/Contract');

// Get all contracts with optional filtering
exports.getContracts = async (req, res) => {
  try {
    const { status, client } = req.query;
    let query = {};

    if (status && status !== 'Todos') {
      query.status = status;
    }

    if (client && client !== 'Todos los clientes') {
      query.client = client;
    }

    const contracts = await Contract.find(query).sort({ createdAt: -1 });
    res.json(contracts);
  } catch (error) {
    console.error('Error fetching contracts:', error);
    res.status(500).json({ message: 'Error al obtener los contratos' });
  }
};

// Get a single contract by ID
exports.getContractById = async (req, res) => {
  try {
    const contract = await Contract.findOne({ id: req.params.id });
    if (!contract) {
      return res.status(404).json({ message: 'Contrato no encontrado' });
    }
    res.json(contract);
  } catch (error) {
    console.error('Error fetching contract:', error);
    res.status(500).json({ message: 'Error al obtener el contrato' });
  }
};

// Create a new contract
exports.createContract = async (req, res) => {
  try {
    const contract = new Contract(req.body);
    await contract.save();
    res.status(201).json(contract);
  } catch (error) {
    console.error('Error creating contract:', error);
    res.status(500).json({ message: 'Error al crear el contrato' });
  }
};

// Update a contract
exports.updateContract = async (req, res) => {
  try {
    const contract = await Contract.findOneAndUpdate(
      { id: req.params.id },
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    );
    if (!contract) {
      return res.status(404).json({ message: 'Contrato no encontrado' });
    }
    res.json(contract);
  } catch (error) {
    console.error('Error updating contract:', error);
    res.status(500).json({ message: 'Error al actualizar el contrato' });
  }
};

// Delete a contract
exports.deleteContract = async (req, res) => {
  try {
    const contract = await Contract.findOneAndDelete({ id: req.params.id });
    if (!contract) {
      return res.status(404).json({ message: 'Contrato no encontrado' });
    }
    res.json({ message: 'Contrato eliminado correctamente' });
  } catch (error) {
    console.error('Error deleting contract:', error);
    res.status(500).json({ message: 'Error al eliminar el contrato' });
  }
};
