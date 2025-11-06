// src/pages/[storeName]/login.js
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap'
import Layout from '../../components/layout/Layout'
import Alert from '../../components/common/Alert'
import PasswordInput from '../../components/common/PasswordInput'
import LoadingSpinner from '../../components/common/LoadingSpinner'

export default function StoreLogin() {
  const router = useRouter()
  const { storeName } = router.query
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState({ show: false, type: '', message: '' })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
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
    setLoading(true)
    setAlert({ show: false, type: '', message: '' })

    if (!formData.email.trim() || !formData.password.trim()) {
      setAlert({
        show: true,
        type: 'error',
        message: 'Email y contraseña son obligatorios'
      })
      setLoading(false)
      return
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, storeName }),
      })

      const data = await response.json()

      if (response.ok) {
        // Verificar que el usuario pertenece a esta tienda
        if (data.user.storeName !== storeName) {
          setAlert({
            show: true,
            type: 'error',
            message: 'Este usuario no pertenece a esta tienda'
          })
          return
        }

        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))
        router.push(`/${storeName}/admin`)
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

  const handleBackToStore = () => {
    router.push(`/${storeName}`)
  }

  const handleForgotPassword = () => {
    router.push('/forgot-password')
  }

  return (
    <Layout title={`Login - ${storeName}`}>
      <Container className="py-5">
        <Row className="justify-content-center min-vh-100 align-items-center">
          <Col lg={5} xl={4}>
            <Card className="card-custom shadow-lg">
              <Card.Body className="p-4">
                <div className="text-center mb-4">
                  <div className="mb-3">
                    <i
                      className="bi bi-shield-lock"
                      style={{ fontSize: '2.5rem', color: 'var(--primary-color)' }}
                    ></i>
                  </div>
                  <h2 className="text-light mb-2">Acceso de Administrador</h2>
                  <p className="text-muted">
                    Administra tu tienda: <strong style={{ color: 'var(--primary-color)' }}>{storeName}</strong>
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
                        <i className="bi bi-shield-lock me-2"></i>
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
                      ¿Quieres ver la tienda pública?
                    </p>
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      onClick={handleBackToStore}
                      style={{ borderColor: 'var(--border-color)', color: 'var(--gray-text)' }}
                    >
                      <i className="bi bi-arrow-left me-1"></i>
                      Volver a {storeName}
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