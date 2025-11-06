// src/pages/login.js
import { useState } from 'react'
import { useRouter } from 'next/router'
import { Container, Row, Col, Card, Button, Form } from 'react-bootstrap'
import Layout from '../components/layout/Layout'
import Alert from '../components/common/Alert'
import LoadingSpinner from '../components/common/LoadingSpinner'
import PasswordInput from '../components/common/PasswordInput'

export default function Login() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    storeName: '',
    email: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState({ show: false, type: '', message: '' })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Función específica para el password input
  const handlePasswordChange = (e) => {
    setFormData(prev => ({
      ...prev,
      password: e.target.value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.email.trim() || !formData.password.trim()) {
      setAlert({
        show: true,
        type: 'error',
        message: 'Email y contraseña son obligatorios'
      })
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        }),
      })

      const data = await response.json()

      if (response.ok) {
        // Guardar token y datos del usuario
        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))

        // Redirigir al panel de administración de la tienda
        router.push(`/${data.user.storeName}/admin`)
      } else {
        setAlert({
          show: true,
          type: 'error',
          message: data.error || 'Error en el login'
        })
      }
    } catch (error) {
      console.error('Login error:', error)
      setAlert({
        show: true,
        type: 'error',
        message: 'Error de conexión. Inténtalo nuevamente.'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = () => {
    router.push('/forgot-password')
  }

  return (
    <Layout title="Iniciar Sesión - Publica Web">
      <Container className="py-5">
        <Row className="justify-content-center min-vh-100 align-items-center">
          <Col lg={5} xl={4}>
            <Card className="card-custom shadow-lg">
              <Card.Body className="p-4">
                <div className="text-center mb-4">
                  <h2 className="text-light mb-2">Iniciar Sesión</h2>
                  <p className="text-muted">Accede al panel de tu tienda</p>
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
                      Email <span className="text-danger">*</span>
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
                  </Form.Group>


                  <Form.Group className="mb-3">
                    <Form.Label className="text-light">
                      Contraseña <span className="text-danger">*</span>
                    </Form.Label>
                    <PasswordInput
                      label="Contraseña"
                      value={formData.password}
                      onChange={handlePasswordChange}
                      placeholder="Tu contraseña"
                      required={true}
                      minLength={6}
                      className="form-control-custom"
                      style={{
                        backgroundColor: 'var(--dark-bg)',
                        borderColor: 'var(--border-color)',
                        color: '#ffffff',
                        height: '42px'
                      }}
                    />
                  </Form.Group>

                  <Button
                    type="submit"
                    className="btn-primary-custom w-100 py-3 mb-3"
                    disabled={loading}
                    style={{ height: '48px' }}
                  >
                    {loading ? (
                      <>
                        <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                        Iniciando Sesión
                      </>
                    ) : (
                      <>
                        <i className="bi bi-box-arrow-in-right me-2"></i>
                        Iniciar Sesión
                      </>
                    )}
                  </Button>

                  {/* Enlace de olvidé mi contraseña */}
                  <div className="text-center mb-3">
                    <Button
                      variant="link"
                      onClick={handleForgotPassword}
                      className="p-0"
                      style={{
                        color: 'var(--primary-color)',
                        textDecoration: 'none',
                        fontSize: '0.9rem'
                      }}
                    >
                      <i className="bi bi-key me-1"></i>
                      ¿Olvidaste tu contraseña?
                    </Button>
                  </div>

                  <hr style={{ borderColor: 'var(--border-color)' }} />

                  <div className="text-center">
                    <p className="text-muted small mb-2">
                      ¿No tienes una tienda aún?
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
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </Layout >
  )
}