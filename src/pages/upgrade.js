import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { Container, Row, Col, Card, Button, Form } from 'react-bootstrap'
import Layout from '../components/layout/Layout'
import Alert from '../components/common/Alert'
import LoadingSpinner from '../components/common/LoadingSpinner'

// ✅ Función para scroll automático
const scrollToTop = () => {
  if (typeof window !== 'undefined') {
    setTimeout(() => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
    }, 100)
  }
}

export default function UpgradePage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [alert, setAlert] = useState({ show: false, type: '', message: '' })
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    telefono: '',
    condicionIva: '',
    razonSocial: '',
    dniCuit: '',
    domicilio: '',
    message: ''
  })

  useEffect(() => {
    const loadUserData = async () => {
      const token = localStorage.getItem('token')

      if (!token) {
        router.push('/login')
        return
      }

      try {
        // ✅ Obtener datos actualizados desde la API
        const response = await fetch('/api/user/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (!response.ok) {
          throw new Error('Error al obtener datos del usuario')
        }

        const data = await response.json()
        const userData = data.user

        console.log('📋 Datos del usuario cargados:', userData)

        setUser(userData)

        // ✅ Pre-llenar TODOS los datos del usuario
        setFormData(prev => ({
          ...prev,
          nombre: userData.nombre || '',
          apellido: userData.apellido || '',
          telefono: userData.telefono || '',
          dniCuit: userData.dniCuit || '',
          // Los siguientes campos están vacíos si son valores por defecto
          condicionIva: (userData.condicionIva && userData.condicionIva !== 'Consumidor Final') ? userData.condicionIva : '',
          razonSocial: (userData.razonSocial && userData.razonSocial !== 'CF') ? userData.razonSocial : '',
          domicilio: (userData.domicilio && userData.domicilio !== 'N/A') ? userData.domicilio : '',
          message: ''
        }))

        setLoading(false)

      } catch (error) {
        console.error('Error cargando datos del usuario:', error)
        setAlert({
          show: true,
          type: 'error',
          message: 'Error al cargar tus datos. Intenta nuevamente.'
        })
        setLoading(false)
      }
    }

    loadUserData()
  }, [router])

  // ✅ Autocompletar Razón Social cuando selecciona Consumidor Final
  // ✅ Limpiar Razón Social cuando cambia a otra opción
  useEffect(() => {
    if (formData.condicionIva === 'Consumidor Final') {
      setFormData(prev => ({ ...prev, razonSocial: 'Consumidor Final' }))
    } else if (formData.razonSocial === 'Consumidor Final') {
      // Si cambia a otra opción y tenía "Consumidor Final", limpia el campo
      setFormData(prev => ({ ...prev, razonSocial: '' }))
    }
  }, [formData.condicionIva])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setAlert({ show: false, type: '', message: '' })

    // ✅ Scroll al top antes de procesar
    scrollToTop()

    try {
      const response = await fetch('/api/upgrade/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          ...formData,
          userEmail: user.email,
          storeName: user.storeName,
          storeTitle: user.storeTitle
        })
      })

      const data = await response.json()

      if (response.ok) {
        setAlert({
          show: true,
          type: 'success',
          message: '¡Solicitud enviada exitosamente! El administrador se pondrá en contacto contigo pronto.'
        })

        // ✅ Scroll al top para ver mensaje de éxito
        scrollToTop()

        setTimeout(() => {
          router.push(`/${user.storeName}/admin`)
        }, 3000)
      } else {
        setAlert({
          show: true,
          type: 'error',
          message: data.error || 'Error al enviar la solicitud'
        })
        // ✅ Scroll al top para ver error
        scrollToTop()
      }
    } catch (error) {
      console.error('Upgrade request error:', error)
      setAlert({
        show: true,
        type: 'error',
        message: 'Error de conexión. Inténtalo nuevamente.'
      })
      // ✅ Scroll al top para ver error
      scrollToTop()
    } finally {
      setSubmitting(false)
    }
  }

  const handleBack = () => {
    if (user?.storeName) {
      router.push(`/${user.storeName}/admin`)
    } else {
      router.push('/login')
    }
  }

  if (loading) {
    return (
      <Layout title="Cargando...">
        <Container className="py-5">
          <LoadingSpinner text="Cargando..." />
        </Container>
      </Layout>
    )
  }

  if (!user) {
    return null
  }

  return (
    <Layout title="Actualizar a Full">
      <Container className="py-4">
        {/* Header */}
        <div className="mb-4">
          <Button
            variant="outline-primary"
            onClick={handleBack}
            className="mb-3"
          >
            <i className="bi bi-arrow-left me-2"></i>
            Volver al Panel Admin
          </Button>
          <h1 className="h2 text-light fw-bold mb-2">
            <i className="bi bi-star me-2" style={{ color: 'var(--primary-color)' }}></i>
            Actualizar a Versión Full
          </h1>
          <p className="text-muted">
            Completa este formulario para solicitar la actualización a plan Full (30 días)
          </p>
        </div>

        {alert.show && (
          <Alert
            type={alert.type}
            message={alert.message}
            dismissible
            onClose={() => setAlert({ show: false, type: '', message: '' })}
          />
        )}

        <Row className="justify-content-center">
          <Col lg={8}>
            {/* Beneficios del Plan Full */}
            <Card className="card-custom mb-4" style={{ borderColor: 'var(--primary-color)' }}>
              <Card.Body className="p-4">
                <h4 className="text-light mb-3">
                  <i className="bi bi-trophy me-2" style={{ color: '#fbbf24' }}></i>
                  Beneficios del Plan Full
                </h4>
                <Row>
                  <Col md={6}>
                    <ul className="text-light" style={{ listStyle: 'none', padding: 0 }}>
                      <li className="mb-2">
                        <i className="bi bi-check-circle-fill me-2" style={{ color: '#10b981' }}></i>
                        30 días de uso completo
                      </li>
                      <li className="mb-2">
                        <i className="bi bi-check-circle-fill me-2" style={{ color: '#10b981' }}></i>
                        Hasta 10 cards/productos, que podés editar cuantas veces quieras
                      </li>
                      <li className="mb-2">
                        <i className="bi bi-check-circle-fill me-2" style={{ color: '#10b981' }}></i>
                        Sin uso de tarjeta, transferís o abonás con tu billetera virtual preferida
                      </li>
                    </ul>
                  </Col>
                  <Col md={6}>
                    <ul className="text-light" style={{ listStyle: 'none', padding: 0 }}>
                      <li className="mb-2">
                        <i className="bi bi-check-circle-fill me-2" style={{ color: '#10b981' }}></i>
                        Links a redes sociales: Facebook, Instagram, WhatsApp
                      </li>
                      <li className="mb-2">
                        <i className="bi bi-check-circle-fill me-2" style={{ color: '#10b981' }}></i>
                        Soporte técnico Prioritario ante cualquier eventualidad
                      </li>
                      <li className="mb-2">
                        <i className="bi bi-check-circle-fill me-2" style={{ color: '#10b981' }}></i>
                        Si se te venció el plan y no renovaste, tenés 5 días extras más para renovar, antes de que la tienda y las cards se eliminen
                      </li>
                    </ul>
                  </Col>
                </Row>
                <div className="text-center mt-3">
                  <h3 className="text-light mb-0">
                    <span style={{ color: 'var(--primary-color)' }}>$17.000</span>
                    <small className="text-muted ms-2">/mes</small>
                  </h3>
                </div>
              </Card.Body>
            </Card>

            {/* Formulario de solicitud */}
            <Card className="card-custom">
              <Card.Header style={{ backgroundColor: 'var(--darker-bg)', borderColor: 'var(--border-color)' }}>
                <h5 className="text-light mb-0">
                  <i className="bi bi-clipboard-check me-2"></i>
                  Datos para Facturación
                </h5>
              </Card.Header>
              <Card.Body className="p-4">
                <Form onSubmit={handleSubmit}>
                  {/* ✅ Datos existentes - DESHABILITADOS */}
                  <div className="mb-4 p-3 rounded" style={{ backgroundColor: 'var(--darker-bg)', border: '1px solid var(--border-color)' }}>
                    <p className="text-muted mb-3">
                      <i className="bi bi-info-circle me-2"></i>
                      Los siguientes datos fueron registrados al crear tu cuenta:
                    </p>

                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label className="text-light">
                            Nombre
                          </Form.Label>
                          <Form.Control
                            type="text"
                            name="nombre"
                            value={formData.nombre}
                            disabled
                            className="form-control-custom"
                            style={{
                              backgroundColor: 'rgba(99, 102, 241, 0.1)',
                              borderColor: 'rgba(99, 102, 241, 0.3)',
                              color: '#e2e8f0',
                              cursor: 'not-allowed',
                              fontWeight: '500'
                            }}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label className="text-light">
                            Apellido
                          </Form.Label>
                          <Form.Control
                            type="text"
                            name="apellido"
                            value={formData.apellido}
                            disabled
                            className="form-control-custom"
                            style={{
                              backgroundColor: 'rgba(99, 102, 241, 0.1)',
                              borderColor: 'rgba(99, 102, 241, 0.3)',
                              color: '#e2e8f0',
                              cursor: 'not-allowed',
                              fontWeight: '500'
                            }}
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label className="text-light">
                            Teléfono/Móvil
                          </Form.Label>
                          <Form.Control
                            type="tel"
                            name="telefono"
                            value={formData.telefono}
                            disabled
                            className="form-control-custom"
                            style={{
                              backgroundColor: 'rgba(99, 102, 241, 0.1)',
                              borderColor: 'rgba(99, 102, 241, 0.3)',
                              color: '#e2e8f0',
                              cursor: 'not-allowed',
                              fontWeight: '500'
                            }}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label className="text-light">
                            DNI/CUIT
                          </Form.Label>
                          <Form.Control
                            type="text"
                            name="dniCuit"
                            value={formData.dniCuit}
                            disabled
                            className="form-control-custom"
                            style={{
                              backgroundColor: 'rgba(99, 102, 241, 0.1)',
                              borderColor: 'rgba(99, 102, 241, 0.3)',
                              color: '#e2e8f0',
                              cursor: 'not-allowed',
                              fontWeight: '500',
                              opacity: 1
                            }}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                  </div>

                  {/* ✅ Datos nuevos - HABILITADOS */}
                  <div className="mb-4">
                    <p className="text-light fw-semibold mb-3">
                      <i className="bi bi-pencil-square me-2" style={{ color: 'var(--primary-color)' }}></i>
                      Completa los siguientes datos para la facturación:
                    </p>

                    <Form.Group className="mb-3">
                      <Form.Label className="text-light">
                        Condición de IVA <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Select
                        name="condicionIva"
                        value={formData.condicionIva}
                        onChange={handleInputChange}
                        required
                        className="form-control-custom"
                      >
                        <option value="">Selecciona una opción</option>
                        <option value="Consumidor Final">Consumidor Final</option>
                        <option value="Responsable Inscripto">Responsable Inscripto</option>
                        <option value="Monotributo">Monotributo</option>
                        <option value="Exento">Exento</option>
                      </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label className="text-light">
                        Razón Social <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        name="razonSocial"
                        value={formData.razonSocial}
                        onChange={handleInputChange}
                        placeholder={formData.condicionIva === 'Responsable Inscripto' ? 'Nombre de la empresa' : 'Consumidor Final'}
                        required
                        disabled={formData.condicionIva === 'Consumidor Final'}
                        className="form-control-custom"
                        style={formData.condicionIva === 'Consumidor Final' ? {
                          backgroundColor: '#1e293b',
                          borderColor: '#475569',
                          color: '#f1f5f9',
                          cursor: 'not-allowed',
                          fontWeight: '500',
                          opacity: 1
                        } : {}}
                      />
                      <Form.Text className="text-muted">
                        {formData.condicionIva === 'Consumidor Final'
                          ? 'Autocompletado como "Consumidor Final"'
                          : 'Si no eres responsable inscripto, selecciona "Consumidor Final" arriba'}
                      </Form.Text>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label className="text-light">
                        Domicilio <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        name="domicilio"
                        value={formData.domicilio}
                        onChange={handleInputChange}
                        placeholder="Calle, número, localidad, provincia"
                        required
                        className="form-control-custom"
                      />
                    </Form.Group>

                    <Form.Group className="mb-4">
                      <Form.Label className="text-light">
                        Mensaje adicional (opcional)
                      </Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        name="message"
                        value={formData.message}
                        onChange={handleInputChange}
                        placeholder="Agrega cualquier comentario o pregunta..."
                        className="form-control-custom"
                      />
                    </Form.Group>
                  </div>

                  <div className="d-grid">
                    <Button
                      type="submit"
                      disabled={submitting}
                      style={{
                        backgroundColor: 'var(--primary-color)',
                        borderColor: 'var(--primary-color)',
                        padding: '0.75rem',
                        fontSize: '1.1rem'
                      }}
                    >
                      {submitting ? (
                        <>
                          <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                          Enviando solicitud...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-send me-2"></i>
                          Enviar Solicitud de Upgrade
                        </>
                      )}
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </Layout>
  )
}