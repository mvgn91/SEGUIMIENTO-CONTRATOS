import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, ProgressBar, Badge } from 'react-bootstrap';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useNavigate } from 'react-router-dom';
import ContratoDetalleModal from './ContratoDetalleModal';
import { formatCurrency } from '../../utils/formatters';

// Mock data that matches the image
const mockContracts = [
  {
    id: 'CT-2023-001',
    status: 'En progreso',
    description: 'Construcción de Edificio Corporativo',
    client: 'Empresa Constructora S.A.',
    amount: 1250000,
    progress: 60.0,
    startDate: '14 ene 23',
    endDate: '30 dic 23'
  },
  {
    id: 'CT-2023-002',
    status: 'En progreso',
    description: 'Reconstrucción de Carretera Principal',
    client: 'Gobierno Estatal',
    amount: 3500000,
    progress: 34.3,
    startDate: '09 feb 23',
    endDate: '29 jun 24'
  }
];

const Contratos = () => {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedContract, setSelectedContract] = useState(null);
  const [filters, setFilters] = useState({
    status: 'En progreso',
    client: 'Todos los clientes'
  });
  const navigate = useNavigate();

  const handleShowModal = (contract) => {
    setSelectedContract(contract);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedContract(null);
  };

  const handleUpdateContract = (updatedContract) => {
    setContracts(prevContracts => 
      prevContracts.map(contract => 
        contract.id === updatedContract.id ? updatedContract : contract
      )
    );
    setShowModal(false);
  };

  useEffect(() => {
    // In a real app, you would fetch contracts from your API
    // For now, we'll use the mock data
    const fetchContracts = async () => {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        setContracts(mockContracts);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching contracts:', error);
        setLoading(false);
      }
    };

    fetchContracts();
  }, []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const filteredContracts = contracts.filter(contract => {
    const statusMatch = filters.status === 'Todos' || contract.status === filters.status;
    const clientMatch = filters.client === 'Todos los clientes' || contract.client === filters.client;
    return statusMatch && clientMatch;
  });


  if (loading) {
    return (
      <Container fluid className="mt-4">
        <div className="text-center">Cargando contratos...</div>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4">
      <h2>Contratos</h2>
      
      {/* Filtros */}
      <Card className="mb-4">
        <Card.Body>
          <Form>
            <Row>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Estado</Form.Label>
                  <Form.Select 
                    name="status"
                    value={filters.status}
                    onChange={handleFilterChange}
                  >
                    <option value="En progreso">En progreso</option>
                    <option value="Completado">Completado</option>
                    <option value="Pendiente">Pendiente</option>
                    <option value="Cancelado">Cancelado</option>
                    <option value="Todos">Todos los estados</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Cliente</Form.Label>
                  <Form.Select 
                    name="client"
                    value={filters.client}
                    onChange={handleFilterChange}
                  >
                    <option>Todos los clientes</option>
                    {[...new Set(contracts.map(c => c.client))].map((client, i) => (
                      <option key={i} value={client}>{client}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4} className="d-flex align-items-end">
                <Button variant="primary" className="w-100">
                  Buscar
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {/* Resultados */}
      <div className="mb-3">
        {filteredContracts.length} {filteredContracts.length === 1 ? 'resultado encontrado' : 'resultados encontrados'}
      </div>

      {/* Lista de contratos */}
      {filteredContracts.map((contract) => (
        <Card key={contract.id} className="mb-3" onClick={() => handleShowModal(contract)} style={{ cursor: 'pointer' }}>
          <Card.Body>
            <Row>
              <Col md={8}>
                <h5>{contract.id} - {contract.status && 
                  <Badge bg={contract.status === 'En progreso' ? 'primary' : 'secondary'} className="ms-2">
                    {contract.status}
                  </Badge>}
                </h5>
                <p className="mb-1">{contract.description}</p>
                <p className="text-muted mb-1">Cliente: {contract.client}</p>
                <p className="mb-0">Monto: <strong>{formatCurrency(contract.amount)}</strong></p>
              </Col>
              <Col md={4}>
                <div className="mb-2">
                  <div className="d-flex justify-content-between">
                    <span>Progreso</span>
                    <span>{contract.progress}%</span>
                  </div>
                  <ProgressBar now={parseFloat(contract.progress)} className="mb-2" />
                </div>
                <div className="d-flex justify-content-between">
                  <div>
                    <small className="d-block">Inicio</small>
                    <strong>{contract.startDate}</strong>
                  </div>
                  <div className="text-end">
                    <small className="d-block">Fin</small>
                    <strong>{contract.endDate}</strong>
                  </div>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      ))}
      
      {selectedContract && (
        <ContratoDetalleModal
          show={showModal}
          handleClose={handleCloseModal}
          contrato={selectedContract}
          onUpdate={handleUpdateContract}
        />
      )}
    </Container>
  );
};

export default Contratos;