import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, ProgressBar } from 'react-bootstrap';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';

const Contratos = () => {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: 'En progreso',
    client: 'Todos los clientes'
  });

  useEffect(() => {
    const fetchContracts = async () => {
      try {
        const contractsRef = collection(db, 'contracts');
        const snapshot = await getDocs(contractsRef);
        const contractsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setContracts(contractsData);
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
    return <div>Cargando contratos...</div>;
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
        <Card key={contract.id} className="mb-3">
          <Card.Body>
            <Row>
              <Col md={8}>
                <h5>{contract.id} - {contract.status && <span className={`badge bg-${contract.status === 'En progreso' ? 'primary' : 'secondary'}`}>
                  {contract.status}
                </span>}</h5>
                <p className="mb-1">{contract.description}</p>
                <p className="text-muted mb-1">Cliente: {contract.client}</p>
                <p className="mb-0">Monto: <strong>{contract.amount}</strong></p>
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
    </Container>
  );
};

export default Contratos;
