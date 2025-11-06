// src/pages/verify-email.js
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { Container, Row, Col, Card, Button } from 'react-bootstrap'
import Layout from '../components/layout/Layout'
import Alert from '../components/common/Alert'
import LoadingSpinner from '../components/common/LoadingSpinner'

export default function VerifyEmail() {
  const router = useRouter()
  const { token } = router.query
  const [loading, setLoading] = useState(true)
  const [verifying, setVerifying] = useState(false)
  const [alert, setAlert] = useState({ show: false, type: '', message: '' })
  const [verificationStatus, setVerificationStatus] = useState('pending') // pending, success, error
  const [userInfo, setUserInfo] = useState(null)

  useEffect(() => {
    if (token) {
      verifyEmail()
    }
  }, [token])

  const verifyEmail = async () => {
    setVerifying(true)
    
    try {
      const response = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      })

      const data = await response.json()

      if (response.ok) {
        setVerificationStatus('success')
        setUserInfo(data.user)
        setAlert({
          show: true,
          type: 'success',
          message: data.message
        })
      } else {
        setVerificationStatus('error')
        setAlert({
          show: true,
          type: 'error',
          message: data.error || 'Error verificando el email'
        })
      }
    } catch (error) {
      console.error('Verification error:', error)
      setVerificationStatus('error')
      setAlert({
        show: true,
        type: 'error',
        message: 'Error de conexión. Inténtalo nuevamente.'
      })
    } finally {
      setLoading(false)
      setVerifying(false)
    }
  }

  if (loading || verifying) {
    return (
      <Layout title="Verificando Email - Publica Web">
        <Container className="py-5">
          <Row className="justify-content-center min-vh-100 align-items-center">
            <Col lg={5} xl={4}>
              <Card className="card-custom shadow-lg">
                <Card.Body className="p-4 text-center">
                  <LoadingSpinner size="lg" text="Verificando tu email..." />
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </Layout>
    )
  }

  if (verificationStatus === 'success') {
    return (
      <Layout title="Email Verificado - Publica Web">
        <Container className="py-5">
          <Row className="justify-content-center min-vh-100 align-items-center">
            <Col lg={6} xl={5}>
              <Card className="card-custom shadow-lg">
                <Card.Body className="p-4 text-center">
                  <div className="mb-4">
                    <i 
                      className="bi bi-check-circle" 
                      style={{ fontSize: '4rem', color: 'var(--success-color)' }}
                    ></i>
                  </div>
                  
                  <h2 className="text-light mb-3">¡Email Verificado!</h2>
                  
                  {userInfo && (
                    <div className="mb-4">
                      <p className="text-muted mb-2">
                        Tu tienda <strong style={{ color: 'var(--primary-color)' }}>"{userInfo.storeTitle}"</strong> ha sido registrada exitosamente.
                      </p>
                      <p className="text-muted small">
                        Email: <strong>{userInfo.email}</strong>
                      </p>
                    </div>
                  )}

                  {alert.show && (
                    <Alert 
                      type={alert.type} 
                      message={alert.message}
                      dismissible
                      onClose={() => setAlert({ show: false, type: '', message: '' })}
                    />
                  )}

                  <div className="mb-4 p-3" style={{ backgroundColor: 'var(--darker-bg)', borderRadius: '8px' }}>
                    <h5 className="text-light mb-2">
                      <i className="bi bi-clock-history me-2"></i>
                      Próximos pasos
                    </h5>
                    <p className="text-muted small mb-0">
                      Un administrador revisará tu solicitud y habilitará los permisos de edición para tu tienda. 
                      Recibirás un email cuando esté lista para usar.
                    </p>
                  </div>

                  <div className="d-grid gap-2">
                    <Button
                      className="btn-primary-custom"
                      onClick={() => router.push('/')}
                    >
                      <i className="bi bi-house me-2"></i>
                      Volver al inicio
                    </Button>
                    
                    {userInfo && (
                      <Button
                        variant="outline-secondary"
                        onClick={() => router.push(`/${userInfo.storeName}`)}
                        style={{ borderColor: 'var(--border-color)', color: 'var(--gray-text)' }}
                      >
                        <i className="bi bi-eye me-2"></i>
                        Ver mi tienda pública
                      </Button>
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </Layout>
    )
  }

  if (verificationStatus === 'error') {
    return (
      <Layout title="Error de Verificación - Publica Web">
        <Container className="py-5">
          <Row className="justify-content-center min-vh-100 align-items-center">
            <Col lg={5} xl={4}>
              <Card className="card-custom shadow-lg">
                <Card.Body className="p-4 text-center">
                  <div className="mb-4">
                    <i 
                      className="bi bi-exclamation-triangle" 
                      style={{ fontSize: '4rem', color: 'var(--warning-color)' }}
                    ></i>
                  </div>
                  
                  <h3 className="text-light mb-3">Error de Verificación</h3>

                  {alert.show && (
                    <Alert 
                      type={alert.type} 
                      message={alert.message}
                      dismissible
                      onClose={() => setAlert({ show: false, type: '', message: '' })}
                    />
                  )}

                  <div className="mb-4 p-3" style={{ backgroundColor: 'var(--darker-bg)', borderRadius: '8px' }}>
                    <p className="text-muted small mb-0">
                      <strong>Posibles causas:</strong>
                      <br />
                      • El enlace ha expirado
                      <br />
                      • El email ya fue verificado anteriormente
                      <br />
                      • El enlace no es válido
                    </p>
                  </div>

                  <div className="d-grid gap-2">
                    <Button
                      className="btn-primary-custom"
                      onClick={() => router.push('/')}
                    >
                      <i className="bi bi-house me-2"></i>
                      Ir al inicio
                    </Button>
                    
                    <Button
                      variant="outline-secondary"
                      onClick={() => router.push('/login')}
                      style={{ borderColor: 'var(--border-color)', color: 'var(--gray-text)' }}
                    >
                      <i className="bi bi-box-arrow-in-right me-2"></i>
                      Intentar login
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

  return null
}