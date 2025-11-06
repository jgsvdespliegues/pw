import { useState } from 'react'
import { useRouter } from 'next/router'
import { Container, Row, Col, Card, Button, Form } from 'react-bootstrap'
import Layout from '../components/layout/Layout'
import Alert from '../components/common/Alert'
import LoadingSpinner from '../components/common/LoadingSpinner'

export default function ForgotPassword() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: '',
    storeName: '',
    firstName: '',
    lastName: ''
  })
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState({ show: false, type: '', message: '' })
  const [emailSent, setEmailSent] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.email.trim() || !formData.storeName.trim()) {
      setAlert({
        show: true,
        type: 'error',
        message: 'Email y nombre de tienda son obligatorios'
      })
      return
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      setAlert({
        show: true,
        type: 'error',
        message: 'Ingresa un email válido'
      })
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email.toLowerCase().trim(),
          storeName: formData.storeName.toLowerCase().trim(),
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim()
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setEmailSent(true)
        setAlert({
          show: true,
          type: 'success',
          message: data.message
        })
      } else {
        setAlert({
          show: true,
          type: 'error',
          message: data.error || 'Error enviando el email de recuperación'
        })
      }
    } catch (error) {
      console.error('Forgot password error:', error)
      setAlert({
        show: true,
        type: 'error',
        message: 'Error de conexión. Inténtalo nuevamente.'
      })
    } finally {
      setLoading(false)
    }
  }

  if (emailSent) {
    return (
      <Layout title="Email Enviado - Publica Web">
        <Container className="py-5">
          <Row className="justify-content-center min-vh-100 align-items-center">
            <Col lg={5} xl={4}>
              <Card className="card-custom shadow-lg">
                <Card.Body className="p-4 text-center">
                  <div className="mb-4">
                    <i 
                      className="bi bi-envelope-check" 
                      style={{ fontSize: '4rem', color: 'var(--success-color)' }}
                    ></i>
                  </div>
                  
                  <h3 className="text-light mb-3">¡Email Enviado!</h3>
                  
                  <p className="text-muted mb-4">
                    Si los datos coinciden con una cuenta registrada, te hemos enviado las instrucciones para restablecer tu contraseña a:
                    <br />
                    <strong style={{ color: 'var(--primary-color)' }}>{formData.email}</strong>
                  </p>

                  {alert.show && (
                    <Alert 
                      type={alert.type} 
                      message={alert.message}
                      dismissible
                      onClose={() => setAlert({ show: false, type: '', message: '' })}
                    />
                  )}

                  <div className="d-grid gap-2">
                    <Button
                      className="btn-primary-custom"
                      onClick={() => router.push('/login')}
                    >
                      <i className="bi bi-arrow-left me-2"></i>
                      Volver al Login
                    </Button>
                    
                    <Button
                      variant="outline-secondary"
                      onClick={() => {
                        setEmailSent(false)
                        setFormData({ email: '', storeName: '', firstName: '', lastName: '' })
                        setAlert({ show: false, type: '', message: '' })
                      }}
                      style={{ borderColor: 'var(--border-color)', color: 'var(--gray-text)' }}
                    >
                      Intentar con otros datos
                    </Button>
                  </div>

                  <div className="mt-4 p-3" style={{ backgroundColor: 'var(--darker-bg)', borderRadius: '8px' }}>
                    <p className="text-muted small mb-0">
                      <i className="bi bi-info-circle me-1"></i>
                      Si no recibes el email en 5 minutos, revisa tu carpeta de spam o verifica que los datos ingresados sean correctos.
                    </p>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </Layout>
    )
  }

  return (
    <Layout title="Recuperar Contraseña - Publica Web">
      <Container className="py-5">
        <Row className="justify-content-center min-vh-100 align-items-center">
          <Col lg={6} xl={5}>
            <Card className="card-custom shadow-lg">
              <Card.Body className="p-4">
                <div className="text-center mb-4">
                  <i 
                    className="bi bi-key" 
                    style={{ fontSize: '3rem', color: 'var(--primary-color)' }}
                  ></i>
                  <h2 className="text-light mt-3 mb-2">¿Olvidaste tu contraseña?</h2>
                  <p className="text-muted">
                    Completa los datos para verificar tu identidad y te enviaremos un enlace de recuperación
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

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label className="text-light">
                      Email de tu cuenta <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="tu@email.com"
                      required
                      className="form-control-custom"
                      style={{
                        backgroundColor: 'var(--dark-bg)',
                        borderColor: 'var(--border-color)',
                        color: '#ffffff',
                        height: '42px'
                      }}
                    />
                    <Form.Text className="text-muted">
                      El email con el que registraste tu tienda
                    </Form.Text>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="text-light">
                      Nombre de tu tienda <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                      type="text"
                      name="storeName"
                      value={formData.storeName}
                      onChange={handleChange}
                      placeholder="Ej: mi-tienda-online"
                      required
                      className="form-control-custom"
                      style={{
                        backgroundColor: 'var(--dark-bg)',
                        borderColor: 'var(--border-color)',
                        color: '#ffffff',
                        height: '42px'
                      }}
                    />
                    <Form.Text className="text-muted">
                      El nombre que aparece en la URL de tu tienda
                    </Form.Text>
                  </Form.Group>

                  <div className="mb-3 p-3" style={{ backgroundColor: 'var(--darker-bg)', borderRadius: '8px' }}>
                    <p className="text-muted small mb-3">
                      <i className="bi bi-info-circle me-1"></i>
                      <strong>Campos adicionales (opcionales):</strong>
                      <br />
                      Ayudan a verificar tu identidad
                    </p>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small text-light">Nombre</Form.Label>
                          <Form.Control
                            type="text"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleChange}
                            placeholder="Tu nombre"
                            className="form-control-custom"
                            size="sm"
                            style={{
                              backgroundColor: 'var(--dark-bg)',
                              borderColor: 'var(--border-color)',
                              color: '#ffffff',
                              height: '38px'
                            }}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small text-light">Apellido</Form.Label>
                          <Form.Control
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                            placeholder="Tu apellido"
                            className="form-control-custom"
                            size="sm"
                            style={{
                              backgroundColor: 'var(--dark-bg)',
                              borderColor: 'var(--border-color)',
                              color: '#ffffff',
                              height: '38px'
                            }}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                  </div>

                  <Button
                    type="submit"
                    className="btn-primary-custom w-100 py-3 mb-4"
                    disabled={loading}
                    style={{ 
                      height: '48px',
                      fontSize: 'clamp(0.85rem, 2.5vw, 1rem)',
                      padding: '0.75rem 0.5rem'
                    }}
                  >
                    {loading ? (
                      <>
                        <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                        <span className="d-none d-sm-inline">Enviando enlace...</span>
                        <span className="d-inline d-sm-none">Enviando...</span>
                      </>
                    ) : (
                      <>
                        <i className="bi bi-envelope me-2"></i>
                        <span className="d-none d-sm-inline">Enviar enlace de recuperación</span>
                        <span className="d-inline d-sm-none">Enviar enlace</span>
                      </>
                    )}
                  </Button>

                  <div className="text-center">
                    <Button
                      variant="link"
                      onClick={() => router.push('/login')}
                      className="p-0"
                      style={{ 
                        color: 'var(--gray-text)', 
                        textDecoration: 'none',
                        fontSize: '0.9rem'
                      }}
                    >
                      <i className="bi bi-arrow-left me-1"></i>
                      Volver al login
                    </Button>
                  </div>
                </Form>

                <hr style={{ borderColor: 'var(--border-color)' }} className="my-4" />

                <div className="text-center">
                  <p className="text-muted small mb-2">
                    ¿No tienes una cuenta?
                  </p>
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    onClick={() => router.push('/')}
                    style={{ borderColor: 'var(--border-color)', color: 'var(--gray-text)' }}
                  >
                    <i className="bi bi-plus-circle me-1"></i>
                    Crear tienda gratis
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </Layout>
  )
}