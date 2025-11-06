import { useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap'
import Layout from '../../components/layout/Layout'
import Alert from '../../components/common/Alert'
import PasswordInput from '../../components/auth/PasswordInput'
import LoadingSpinner from '../../components/common/LoadingSpinner'

export default function AdminLogin() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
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

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setAlert({ show: false, type: '', message: '' })

    try {
      const response = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok) {
        // Guardar token de admin
        localStorage.setItem('adminToken', data.token)
        localStorage.setItem('admin', JSON.stringify(data.admin))

        // Redirigir al panel de administración
        router.push('/admin/dashboard')
      } else {
        setAlert({
          show: true,
          type: 'error',
          message: data.error || 'Error en el login de administrador'
        })
      }
    } catch (error) {
      console.error('Admin login error:', error)
      setAlert({
        show: true,
        type: 'error',
        message: 'Error de conexión. Inténtalo nuevamente.'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout title="Admin Login - Publica Web">
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col lg={5} xl={4}>
            <Card className="card-custom shadow-lg">
              <Card.Body className="p-4">
                <div className="text-center mb-4">
                  <div 
                    className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                    style={{
                      width: '80px',
                      height: '80px',
                      backgroundColor: 'var(--danger-color)',
                    }}
                  >
                    <i className="bi bi-shield-lock text-white" style={{ fontSize: '2rem' }}></i>
                  </div>
                  <h2 className="text-light mb-2">Administrador</h2>
                  <p className="text-muted">Panel de control principal</p>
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
                    <Form.Label>
                      Email de Administrador <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="admin@publica.com"
                      required
                      className="form-control-custom"
                    />
                  </Form.Group>

                  <PasswordInput
                    label="Contraseña de Administrador"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Contraseña de administrador"
                    required
                  />

                  <Button
                    type="submit"
                    className="w-100 py-3 mb-3"
                    style={{ backgroundColor: 'var(--danger-color)', borderColor: 'var(--danger-color)' }}
                    disabled={loading}
                  >
                    {loading ? (
                      <LoadingSpinner size="sm" text="" />
                    ) : (
                      <>
                        <i className="bi bi-shield-lock me-2"></i>
                        Acceder como Administrador
                      </>
                    )}
                  </Button>

                  <div className="text-center">
                    <p className="text-muted mb-2">¿No eres administrador?</p>
                    <Link href="/" className="text-decoration-none">
                      <span style={{ color: 'var(--primary-color)' }}>
                        Ir al sitio principal
                      </span>
                    </Link>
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