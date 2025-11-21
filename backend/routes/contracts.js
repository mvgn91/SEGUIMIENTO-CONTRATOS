const express = require('express');
const router = express.Router();
const contractController = require('../controllers/contractController');

// Get all contracts with optional query parameters
router.get('/', contractController.getContracts);

// Get a single contract by ID
router.get('/:id', contractController.getContractById);

// Create a new contract
router.post('/', contractController.createContract);

// Update a contract by ID
router.put('/:id', contractController.updateContract);

// Delete a contract by ID
router.delete('/:id', contractController.deleteContract);

module.exports = router;
