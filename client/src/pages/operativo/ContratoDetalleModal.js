import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col, Tab, Nav, Badge, ProgressBar, InputGroup, FormControl, Card } from 'react-bootstrap';
import { DollarSign, FileText, Calendar, Clock, Plus, Edit, Trash2, User, Info, Percent, CalendarDays, FileEdit, Save, X, FilePlus, Check, CheckCircle, FileCheck, Building, FileSignature } from 'lucide-react';

// Componente para formatear moneda
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
  }).format(amount);
};

const ContratoDetalleModal = ({ show, handleClose, contrato }) => {
  // Estado para el formulario del contrato
  const [formData, setFormData] = useState({
    ...contrato,
    montoTotal: contrato?.amount || contrato?.montoTotal || 0,
    fechaInicio: contrato?.startDate || contrato?.fechaInicio || 'No especificada',
    fechaFin: contrato?.endDate || contrato?.fechaFin || 'No especificada',
    descripcion: contrato?.description || contrato?.descripcion || 'Sin descripción',
    cliente: contrato?.client || contrato?.cliente || 'No especificado',
    progreso: contrato?.progress || contrato?.progreso || 0,
    status: contrato?.status || 'Sin estado',
    workflow: {
      documentacionEntregada: contrato?.workflow?.documentacionEntregada || false,
      fechaEntrega: contrato?.workflow?.fechaEntrega || '',
      archivosEntregados: contrato?.workflow?.archivosEntregados || [],
      constructoraAprobado: contrato?.workflow?.constructoraAprobado || false,
      fechaAprobacion: contrato?.workflow?.fechaAprobacion || '',
      archivosAprobacion: contrato?.workflow?.archivosAprobacion || []
    }
  });

  // Estado para las estimaciones
  const [estimaciones, setEstimaciones] = useState([
    {
      id: 1,
      numero: 'EST-001',
      fecha: '2023-11-20',
      monto: 250000,
      estatus: 'Pendiente',
      tipo: 'Anticipo',
      descripcion: 'Anticipo inicial del contrato',
      evidencias: [],
      workflow: {
        constructora: {
          estatus: 'pendiente', // 'pendiente', 'en_revision', 'aprobado', 'rechazado'
          fechaRevision: null,
          comentarios: '',
          documentos: []
        },
        controlPresupuestal: {
          estatus: 'pendiente', // 'pendiente', 'en_revision', 'aprobado', 'rechazado'
          fechaAprobacion: null,
          ordenCompra: {
            numero: '',
            fecha: '',
            monto: 0
          },
          comentarios: ''
        }
      }
    }
  ]);

  // Estado para el formulario de nueva estimación
  const [nuevaEstimacion, setNuevaEstimacion] = useState({
    fecha: '',
    monto: '',
    tipo: 'Parcial',
    descripcion: ''
  });

  // Estado para manejar la subida de archivos
  const [archivos, setArchivos] = useState([]);

  // Estado para el modo edición
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('detalles');

  // Función para calcular el progreso del contrato
  const calculateProgress = () => {
    if (!formData.fechaInicio || !formData.fechaFin) return 0;
    const start = new Date(formData.fechaInicio);
    const end = new Date(formData.fechaFin);
    const today = new Date();
    
    if (today > end) return 100;
    if (today < start) return 0;
    
    const total = end - start;
    const elapsed = today - start;
    return Math.round((elapsed / total) * 100);
  };

  // Función para calcular los días restantes
  const daysRemaining = formData.fechaFin 
    ? Math.max(0, Math.ceil((new Date(formData.fechaFin) - new Date()) / (1000 * 60 * 60 * 24)))
    : 0;

  // Función para guardar cambios
  const saveChanges = () => {
    // Lógica para guardar cambios
    setIsEditing(false);
  };

  // Función para toggle el modo edición
  const toggleEdit = () => setIsEditing(!isEditing);

  // Manejar cambios en el formulario de estimación
  const handleEstimacionChange = (e) => {
    const { name, value } = e.target;
    setNuevaEstimacion(prev => ({
      ...prev,
      [name]: name === 'monto' ? parseFloat(value) || '' : value
    }));
  };

  // Agregar nueva estimación
  const agregarEstimacion = (e) => {
    e.preventDefault();
    const nueva = {
      ...nuevaEstimacion,
      id: estimaciones.length + 1,
      numero: `EST-${String(estimaciones.length + 1).padStart(3, '0')}`,
      estatus: 'Pendiente',
      evidencias: [],
      workflow: {
        constructora: {
          estatus: 'pendiente',
          fechaRevision: null,
          comentarios: '',
          documentos: []
        },
        controlPresupuestal: {
          estatus: 'pendiente',
          fechaAprobacion: null,
          ordenCompra: {
            numero: '',
            fecha: '',
            monto: 0
          },
          comentarios: ''
        }
      }
    };
    
    setEstimaciones([...estimaciones, nueva]);
    setNuevaEstimacion({
      fecha: '',
      monto: '',
      tipo: 'Parcial',
      descripcion: ''
    });
  };

  // Manejar carga de archivos
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const newFiles = files.map(file => ({
      id: Date.now() + Math.random().toString(36).substr(2, 9),
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      uploadedAt: new Date().toISOString()
    }));
    setArchivos([...archivos, ...newFiles]);
  };

  // Eliminar archivo
  const eliminarArchivo = (fileId) => {
    setArchivos(archivos.filter(file => file.id !== fileId));
  };
  
  // Aprobar revisión de constructora
  const aprobarConstructora = (estimacionId) => {
    setEstimaciones(estimaciones.map(est => {
      if (est.id === estimacionId) {
        return {
          ...est,
          workflow: {
            ...est.workflow,
            constructora: {
              ...est.workflow.constructora,
              estatus: 'aprobado',
              fechaRevision: new Date().toISOString()
            }
          }
        };
      }
      return est;
    }));
  };
  
  // Rechazar revisión de constructora
  const rechazarConstructora = (estimacionId, comentarios) => {
    setEstimaciones(estimaciones.map(est => {
      if (est.id === estimacionId) {
        return {
          ...est,
          workflow: {
            ...est.workflow,
            constructora: {
              ...est.workflow.constructora,
              estatus: 'rechazado',
              fechaRevision: new Date().toISOString(),
              comentarios: comentarios
            }
          }
        };
      }
      return est;
    }));
  };
  
  // Aprobar control presupuestal
  const aprobarControlPresupuestal = (estimacionId, ordenCompra) => {
    setEstimaciones(estimaciones.map(est => {
      if (est.id === estimacionId) {
        return {
          ...est,
          workflow: {
            ...est.workflow,
            controlPresupuestal: {
              ...est.workflow.controlPresupuestal,
              estatus: 'aprobado',
              fechaAprobacion: new Date().toISOString(),
              ordenCompra: {
                ...ordenCompra,
                fecha: new Date().toISOString()
              }
            }
          }
        };
      }
      return est;
    }));
  };

  // Función para aprobar desde constructora
  const aprobarDesdeConstructora = () => {
    setFormData(prev => ({
      ...prev,
      workflow: {
        ...prev.workflow,
        constructoraAprobado: true,
        fechaAprobacionConstructora: new Date().toISOString()
      }
    }));
  };

  // Función para aprobar desde control presupuestal
  const aprobarDesdeControlPresupuestal = () => {
    setFormData(prev => ({
      ...prev,
      workflow: {
        ...prev.workflow,
        controlPresupuestalAprobado: true,
        fechaAprobacionControl: new Date().toISOString()
      }
    }));
  };

  // Guardar cambios del contrato
  const guardarCambios = () => {
    // Aquí iría la lógica para guardar los cambios en la base de datos
    console.log('Guardando cambios:', formData);
    // Cerrar el modal después de guardar
    handleClose();
  };

  // Estilos para la línea de tiempo
  const timelineStyles = `
    .timeline {
      position: relative;
      padding-left: 2rem;
      margin: 0 0 0 1rem;
      border-left: 2px solid #e9ecef;
    }
    
    .timeline-item {
      position: relative;
      padding-bottom: 1.5rem;
    }
    
    .timeline-marker {
      position: absolute;
      left: -2.5rem;
      top: 0.25rem;
      width: 1rem;
      height: 1rem;
      border-radius: 50%;
      border: 2px solid #fff;
      box-shadow: 0 0 0 2px #0d6efd;
    }
    
    .timeline-content {
      padding: 0.5rem 1rem;
      background-color: #f8f9fa;
      border-radius: 0.5rem;
      margin-bottom: 1rem;
    }
  `;

  return (
    <>
      <style>{timelineStyles}</style>
      <Modal show={show} onHide={handleClose} size="xl" className="modal-detalle-contrato" centered>
      <Modal.Header className="border-0 pb-0 position-relative">
        <div className="w-100">
          <div className="d-flex justify-content-between align-items-start">
            <div>
              <div className="d-flex align-items-center mb-2">
                <h4 className="mb-0 fw-bold me-3">{contrato?.id || 'Nuevo Contrato'}</h4>
                <Badge bg={formData.status === 'Activo' ? 'success' : 'secondary'} className="text-uppercase">
                  {formData.status || 'Sin estado'}
                </Badge>
              </div>
              <div className="text-muted d-flex align-items-center">
                <User size={16} className="me-2" />
                {isEditing ? (
                  <Form.Control 
                    type="text" 
                    value={formData.cliente}
                    onChange={(e) => setFormData({...formData, cliente: e.target.value})}
                    size="sm"
                    className="w-auto d-inline-block"
                  />
                ) : (
                  <span>{formData.cliente || 'Cliente no especificado'}</span>
                )}
              </div>
            </div>
            <div className="d-flex gap-2">
              {isEditing ? (
                <>
                  <Button variant="outline-secondary" size="sm" onClick={() => setIsEditing(false)}>
                    <X size={16} className="me-1" /> Cancelar
                  </Button>
                  <Button variant="primary" size="sm" onClick={saveChanges}>
                    <Save size={16} className="me-1" /> Guardar
                  </Button>
                </>
              ) : (
                <Button variant="outline-primary" size="sm" onClick={toggleEdit}>
                  <FileEdit size={16} className="me-1" /> Editar
                </Button>
              )}
            </div>
          </div>
        </div>
      </Modal.Header>
      
      <Modal.Body className="pt-3">
        <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
          <Nav variant="tabs" className="border-0 mb-4">
            <Nav.Item>
              <Nav.Link eventKey="detalles" className={`text-dark fw-medium ${activeTab === 'detalles' ? 'border-bottom border-primary border-3' : ''}`}>
                <FileText size={16} className="me-2" />
                Detalles
              </Nav.Link>
            </Nav.Item>
            <Nav.Item>
              <Nav.Link eventKey="estimaciones" className={`text-dark fw-medium ${activeTab === 'estimaciones' ? 'border-bottom border-primary border-3' : ''}`}>
                <DollarSign size={16} className="me-2" />
                Estimaciones
                {estimaciones.length > 0 && (
                  <Badge bg="primary" className="ms-2">
                    {estimaciones.length}
                  </Badge>
                )}
              </Nav.Link>
            </Nav.Item>
          </Nav>
          
          <Tab.Content>
            {/* Pestaña de Detalles */}
            <Tab.Pane eventKey="detalles">
              <Row className="g-4">
                {/* Sección de Monto Total */}
                <Col md={4}>
                  <div className="card h-100 border-0 shadow-sm">
                    <div className="card-body d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-center mb-4">
                        <div className="d-flex align-items-center">
                          <div className="bg-primary bg-opacity-10 p-2 rounded me-2">
                            <DollarSign size={18} className="text-primary" />
                          </div>
                          <h6 className="card-title text-muted text-uppercase small fw-bold mb-0">
                            Monto Total
                          </h6>
                        </div>
                      </div>
                      
                      <div className="mb-4">
                        {isEditing ? (
                          <InputGroup className="mb-3">
                            <InputGroup.Text>$</InputGroup.Text>
                            <FormControl 
                              value={formData.montoTotal} 
                              onChange={(e) => setFormData({...formData, montoTotal: e.target.value})}
                            />
                          </InputGroup>
                        ) : (
                          <h2 className="text-primary mb-0">{formatCurrency(formData.montoTotal)}</h2>
                        )}
                      </div>
                      
                      <div className="mt-auto">
                        <div className="bg-light p-3 rounded">
                          <div className="d-flex justify-content-between mb-2">
                            <span className="text-muted small">Base:</span>
                            <span className="fw-medium">{formatCurrency(formData.montoTotal / 1.16)}</span>
                          </div>
                          <div className="d-flex justify-content-between">
                            <span className="text-muted small">IVA (16%):</span>
                            <span className="fw-medium">{formatCurrency(formData.montoTotal * 0.16)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Col>

                {/* Sección de Fechas */}
                <Col md={4}>
                  <div className="card h-100 border-0 shadow-sm">
                    <div className="card-body d-flex flex-column">
                      <div className="d-flex align-items-center mb-4">
                        <div className="bg-primary bg-opacity-10 p-2 rounded me-2">
                          <Calendar size={18} className="text-primary" />
                        </div>
                        <h6 className="card-title text-muted text-uppercase small fw-bold mb-0">
                          Fechas
                        </h6>
                      </div>
                      
                      <div className="mb-4">
                        <div className="mb-3">
                          <div className="text-muted small mb-1">Inicio</div>
                          {isEditing ? (
                            <Form.Control 
                              type="date" 
                              value={formData.fechaInicio}
                              onChange={(e) => setFormData({...formData, fechaInicio: e.target.value})}
                              size="sm"
                              className="w-100"
                            />
                          ) : (
                            <div className="fw-medium">{formData.fechaInicio || 'No especificada'}</div>
                          )}
                        </div>
                        
                        <div className="mb-3">
                          <div className="text-muted small mb-1">Término</div>
                          {isEditing ? (
                            <Form.Control 
                              type="date" 
                              value={formData.fechaFin}
                              onChange={(e) => setFormData({...formData, fechaFin: e.target.value})}
                              size="sm"
                              min={formData.fechaInicio}
                              className="w-100"
                            />
                          ) : (
                            <div className="fw-medium">{formData.fechaFin || 'No especificada'}</div>
                          )}
                        </div>
                      </div>
                      
                      <div className="mt-auto pt-3 border-top">
                        <div className="d-flex align-items-center text-muted small">
                          <Info size={16} className="me-2" />
                          <span>{daysRemaining > 0 ? `${daysRemaining} días restantes` : 'Contrato finalizado'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Col>

                {/* Sección de Anticipo */}
                <Col md={4}>
                  <div className="card h-100 border-0 shadow-sm">
                    <div className="card-body d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-center mb-4">
                        <div className="d-flex align-items-center">
                          <div className="bg-primary bg-opacity-10 p-2 rounded me-2">
                            <Percent size={18} className="text-primary" />
                          </div>
                          <h6 className="card-title text-muted text-uppercase small fw-bold mb-0">
                            Anticipo
                          </h6>
                        </div>
                        <Badge bg="warning" className="text-dark">
                          Pendiente
                        </Badge>
                      </div>
                      
                      <div className="mb-4">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <div className="text-muted small mb-1">Monto</div>
                            <h2 className="text-success mb-0">{formatCurrency(formData.montoTotal * 0.3)}</h2>
                          </div>
                          <div className="bg-success bg-opacity-10 p-3 rounded">
                            <DollarSign size={24} className="text-success" />
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-auto">
                        <div className="alert alert-warning p-3 small mb-0">
                          <div className="d-flex align-items-center">
                            <Clock size={16} className="me-2" />
                            <span>30% del total - Pendiente de pago</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Col>

                {/* Descripción del Proyecto */}
                <Col md={12}>
                  <div className="card border-0 shadow-sm">
                    <div className="card-body">
                      <h6 className="card-title text-muted text-uppercase small fw-bold mb-3">
                        <FileText size={16} className="me-2" />
                        Descripción del Proyecto
                      </h6>
                      {isEditing ? (
                        <Form.Control
                          as="textarea"
                          rows={4}
                          value={formData.descripcion}
                          onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                          placeholder="Agrega una descripción detallada del proyecto..."
                        />
                      ) : (
                        <div className="p-3 bg-light rounded">
                          {formData.descripcion ? (
                            <p className="mb-0">{formData.descripcion}</p>
                          ) : (
                            <p className="text-muted mb-0">No se ha proporcionado una descripción</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </Col>
              </Row>
            </Tab.Pane>
            
            {/* Pestaña de Estimaciones */}
            <Tab.Pane eventKey="estimaciones">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="d-flex align-items-center">
                  <div className="bg-primary bg-opacity-10 p-2 rounded me-3">
                    <DollarSign size={20} className="text-primary" />
                  </div>
                  <h4 className="mb-0 fw-bold">Estimaciones</h4>
                </div>
                <Button 
                  variant="primary" 
                  size="sm"
                  onClick={() => document.getElementById('nuevaEstimacionForm').scrollIntoView({ behavior: 'smooth' })}
                  className="d-flex align-items-center"
                >
                  <Plus size={16} className="me-1" /> Nueva Estimación
                </Button>
              </div>
              
              {estimaciones.length === 0 ? (
                <div className="text-center py-5 border rounded bg-light">
                  <FileText size={48} className="text-muted mb-3" />
                  <h5>No hay estimaciones registradas</h5>
                  <p className="text-muted mb-4">Comienza agregando una nueva estimación</p>
                  <Button 
                    variant="outline-primary" 
                    onClick={() => document.getElementById('nuevaEstimacionForm').scrollIntoView({ behavior: 'smooth' })}
                  >
                    <Plus size={16} className="me-1" /> Crear Primera Estimación
                  </Button>
                </div>
              ) : (
                <div className="card border-0 shadow-sm mb-4">
                  <div className="table-responsive">
                    <table className="table table-hover mb-0">
                      <thead className="bg-light">
                        <tr>
                          <th className="text-uppercase small fw-bold text-muted">Número</th>
                          <th className="text-uppercase small fw-bold text-muted">Fecha</th>
                          <th className="text-uppercase small fw-bold text-muted">Monto</th>
                          <th className="text-uppercase small fw-bold text-muted">Tipo</th>
                          <th className="text-uppercase small fw-bold text-muted">Estatus</th>
                          <th className="text-uppercase small fw-bold text-muted text-end">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {estimaciones.map((est) => (
                          <tr key={est.id} className="align-middle">
                            <td className="fw-medium">{est.numero}</td>
                            <td>{est.fecha}</td>
                            <td className="fw-medium">{formatCurrency(est.monto)}</td>
                            <td>
                              <Badge 
                                bg="light" 
                                className="text-dark border"
                                style={{ 
                                  backgroundColor: est.tipo === 'Anticipo' ? '#e8f5e9' : 
                                                 est.tipo === 'Liquidación' ? '#e3f2fd' : '#fff8e1',
                                  borderColor: est.tipo === 'Anticipo' ? '#c8e6c9' : 
                                              est.tipo === 'Liquidación' ? '#bbdefb' : '#ffe082'
                                }}
                              >
                                {est.tipo}
                              </Badge>
                            </td>
                            <td>
                              <Badge 
                                bg={
                                  est.estatus === 'Pendiente' ? 'warning' :
                                  est.estatus === 'Aprobada' ? 'success' : 'secondary'
                                }
                                className="text-uppercase"
                              >
                                {est.estatus}
                              </Badge>
                            </td>
                            <td className="text-end">
                              <Button 
                                variant="outline-light" 
                                size="sm" 
                                className="p-1 me-1" 
                                title="Editar"
                              >
                                <Edit size={16} className="text-primary" />
                              </Button>
                              <Button 
                                variant="outline-light" 
                                size="sm" 
                                className="p-1" 
                                title="Eliminar"
                              >
                                <Trash2 size={16} className="text-danger" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              
              {/* Formulario de Nueva Estimación */}
              <div id="nuevaEstimacionForm" className="card border-0 shadow-sm">
                <div className="card-body">
                  <div className="d-flex align-items-center mb-4">
                    <div className="bg-primary bg-opacity-10 p-2 rounded me-2">
                      <FilePlus size={20} className="text-primary" />
                    </div>
                    <h5 className="mb-0 fw-bold">Nueva Estimación</h5>
                  </div>
                  
                  <Form onSubmit={agregarEstimacion}>
                    <Row className="g-3">
                      <Col md={4}>
                        <Form.Group>
                          <Form.Label className="small text-muted mb-1">Fecha</Form.Label>
                          <Form.Control 
                            type="date" 
                            name="fecha" 
                            value={nuevaEstimacion.fecha}
                            onChange={handleEstimacionChange}
                            className="form-control-lg"
                            required 
                          />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group>
                          <Form.Label className="small text-muted mb-1">Monto</Form.Label>
                          <div className="input-group input-group-lg">
                            <span className="input-group-text bg-light">$</span>
                            <Form.Control 
                              type="number" 
                              name="monto" 
                              value={nuevaEstimacion.monto}
                              onChange={handleEstimacionChange}
                              step="0.01"
                              min="0"
                              className="form-control-lg"
                              required 
                            />
                          </div>
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group>
                          <Form.Label className="small text-muted mb-1">Tipo</Form.Label>
                          <Form.Select 
                            name="tipo" 
                            value={nuevaEstimacion.tipo}
                            onChange={handleEstimacionChange}
                            className="form-select-lg"
                            required
                          >
                            <option value="Parcial">Parcial</option>
                            <option value="Anticipo">Anticipo</option>
                            <option value="Liquidación">Liquidación</option>
                          </Form.Select>
                        </Form.Group>
                      </Col>
                      
                      <Col md={12}>
                        <Form.Group>
                          <Form.Label className="small text-muted mb-1">Descripción</Form.Label>
                          <Form.Control 
                            as="textarea" 
                            rows={3} 
                            name="descripcion"
                            value={nuevaEstimacion.descripcion}
                            onChange={handleEstimacionChange}
                            className="form-control-lg"
                            required 
                          />
                        </Form.Group>
                      </Col>
                      
                      <Col md={12}>
                        <Form.Group>
                          <Form.Label className="small text-muted mb-1">Evidencias (Opcional)</Form.Label>
                          <div className="border rounded p-3">
                            <div className="d-flex align-items-center">
                              <div className="flex-grow-1">
                                <Form.Control 
                                  type="file" 
                                  className="form-control-lg" 
                                  multiple 
                                  onChange={handleFileUpload}
                                />
                                <div className="form-text">Puedes seleccionar múltiples archivos</div>
                              </div>
                            </div>
                            
                            {archivos.length > 0 && (
                              <div className="mt-3">
                                <h6 className="small text-muted mb-2">Archivos a subir:</h6>
                                <div className="list-group">
                                  {archivos.map((file, index) => (
                                    <div key={index} className="list-group-item d-flex justify-content-between align-items-center p-2">
                                      <div className="d-flex align-items-center">
                                        <FileText size={16} className="me-2 text-muted" />
                                        <span className="small">{file.name}</span>
                                      </div>
                                      <Button 
                                        variant="link" 
                                        className="p-0" 
                                        onClick={(e) => {
                                          e.preventDefault();
                                          eliminarArchivo(index);
                                        }}
                                      >
                                        <X size={16} className="text-danger" />
                                      </Button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </Form.Group>
                      </Col>
                      
                      <Col xs={12} className="mt-3">
                        <div className="d-flex justify-content-end gap-2">
                          <Button 
                            variant="outline-secondary" 
                            size="lg"
                            onClick={(e) => {
                              e.preventDefault();
                              setNuevaEstimacion({
                                fecha: '',
                                monto: '',
                                tipo: 'Parcial',
                                descripcion: ''
                              });
                              setArchivos([]);
                            }}
                          >
                            Cancelar
                          </Button>
                          <Button 
                            variant="primary" 
                            type="submit"
                            size="lg"
                            className="d-flex align-items-center"
                          >
                            <Save size={18} className="me-2" /> Guardar Estimación
                          </Button>
                        </div>
                      </Col>
                    </Row>
                  </Form>
                </div>
              </div>
            </Tab.Pane>
            
            {/* Pestaña de Flujo de Aprobación */}
            <Tab.Pane eventKey="workflow">
              <div className="mb-4">
                <h4 className="fw-bold mb-4">Flujo de Aprobación de Contrato</h4>
                
                <div className="row g-4">
                  {/* Paso 1: Revisión de Constructora */}
                  <div className="col-12">
                    <div className="card border-0 shadow-sm">
                      <div className="card-body">
                        <div className="d-flex align-items-center mb-3">
                          <div className="bg-primary bg-opacity-10 p-2 rounded me-3">
                            <Building size={20} className="text-primary" />
                          </div>
                          <h5 className="mb-0 fw-bold">1. Revisión de Constructora</h5>
                          <Badge bg="warning" className="ms-3">Pendiente</Badge>
                        </div>
                        
                        <p className="text-muted mb-4">
                          La constructora debe revisar y validar la documentación presentada. 
                          Se espera concretar el trámite durante la primera semana.
                        </p>
                        
                        <div className="mb-3">
                          <Form.Label className="small text-muted mb-2">Documentos Requeridos</Form.Label>
                          <div className="list-group">
                            <div className="list-group-item d-flex justify-content-between align-items-center">
                              <div className="d-flex align-items-center">
                                <FileText size={16} className="me-2 text-muted" />
                                <span>Documento de Identificación Oficial</span>
                              </div>
                              <CheckCircle size={16} className="text-success" />
                            </div>
                            <div className="list-group-item d-flex justify-content-between align-items-center">
                              <div className="d-flex align-items-center">
                                <FileText size={16} className="me-2 text-muted" />
                                <span>Comprobante de Domicilio</span>
                              </div>
                              <CheckCircle size={16} className="text-success" />
                            </div>
                            <div className="list-group-item d-flex justify-content-between align-items-center">
                              <div className="d-flex align-items-center">
                                <FileText size={16} className="me-2 text-muted" />
                                <span>Documentos Fiscales</span>
                              </div>
                              <X size={16} className="text-danger" />
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-3">
                          <Form.Group className="mb-3">
                            <Form.Label className="small text-muted">Comentarios</Form.Label>
                            <Form.Control as="textarea" rows={3} placeholder="Agregar comentarios sobre la revisión" />
                          </Form.Group>
                          
                          <div className="d-flex justify-content-between align-items-center">
                            <div>
                              <Button variant="outline-secondary" size="sm" className="me-2">
                                <FilePlus size={16} className="me-1" /> Subir Documentos
                              </Button>
                            </div>
                            <div>
                              <Button variant="outline-danger" size="sm" className="me-2">
                                <X size={16} className="me-1" /> Rechazar
                              </Button>
                              <Button variant="primary" size="sm">
                                <Check size={16} className="me-1" /> Aprobar
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Paso 2: Aprobación de Control Presupuestal */}
                  <div className="col-12">
                    <div className="card border-0 shadow-sm">
                      <div className="card-body">
                        <div className="d-flex align-items-center mb-3">
                          <div className="bg-primary bg-opacity-10 p-2 rounded me-3">
                            <FileCheck size={20} className="text-primary" />
                          </div>
                          <h5 className="mb-0 fw-bold">2. Aprobación de Control Presupuestal</h5>
                          <Badge bg="secondary" className="ms-3">En espera</Badge>
                        </div>
                        
                        <p className="text-muted mb-4">
                          Control Presupuestal debe generar una Orden de Compra que respalde la estimación actual.
                        </p>
                        
                        <div className="row g-3">
                          <div className="col-md-4">
                            <Form.Group>
                              <Form.Label className="small text-muted">Número de Orden de Compra</Form.Label>
                              <Form.Control type="text" placeholder="Ej: OC-2023-001" disabled />
                            </Form.Group>
                          </div>
                          <div className="col-md-4">
                            <Form.Group>
                              <Form.Label className="small text-muted">Fecha de Orden</Form.Label>
                              <Form.Control type="date" disabled />
                            </Form.Group>
                          </div>
                          <div className="col-md-4">
                            <Form.Group>
                              <Form.Label className="small text-muted">Monto</Form.Label>
                              <Form.Control type="text" placeholder="$0.00" disabled />
                            </Form.Group>
                          </div>
                        </div>
                        
                        <div className="mt-4 pt-3 border-top">
                          <div className="alert alert-info mb-0">
                            <div className="d-flex align-items-center">
                              <Info size={16} className="me-2" />
                              <span>Este paso se habilitará una vez que la constructora haya aprobado la documentación.</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Resumen del Flujo */}
              <div className="card border-0 shadow-sm mt-4">
                <div className="card-body">
                  <h5 className="fw-bold mb-4">Resumen del Flujo</h5>
                  
                  <div className="timeline">
                    <div className="timeline-item">
                      <div className="timeline-marker bg-primary"></div>
                      <div className="timeline-content">
                        <div className="d-flex justify-content-between">
                          <h6 className="fw-bold mb-1">Inicio del Proceso</h6>
                          <small className="text-muted">20/11/2023</small>
                        </div>
                        <p className="text-muted small mb-0">Se ha iniciado el proceso de aprobación del contrato.</p>
                      </div>
                    </div>
                    
                    <div className="timeline-item">
                      <div className="timeline-marker bg-primary"></div>
                      <div className="timeline-content">
                        <div className="d-flex justify-content-between">
                          <h6 className="fw-bold mb-1">Documentación Cargada</h6>
                          <small className="text-muted">21/11/2023</small>
                        </div>
                        <p className="text-muted small mb-0">Se han cargado los documentos iniciales para revisión.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Tab.Pane>
          </Tab.Content>
        </Tab.Container>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Cerrar
        </Button>
        <Button variant="primary" onClick={guardarCambios}>
          Guardar Cambios
        </Button>
      </Modal.Footer>
    </Modal>
    </>
  );
};

export default ContratoDetalleModal;