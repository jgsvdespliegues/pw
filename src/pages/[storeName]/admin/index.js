import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { Container, Row, Col, Card, Button, Modal, Form } from 'react-bootstrap'
import Layout from '../../../components/layout/Layout'
import Alert from '../../../components/common/Alert'
import LoadingSpinner from '../../../components/common/LoadingSpinner'
import PasswordInput from '../../../components/common/PasswordInput'
import RenewRequestModal from '../../../components/common/RenewRequestModal'
import AddStoreButton from '../../../components/dashboard/AddStoreButton'

export default function AdminPanel() {
  const router = useRouter()
  const { storeName } = router.query
  const [showLoginModal, setShowLoginModal] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)
  const [planInfo, setPlanInfo] = useState(null)
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState({ show: false, type: '', message: '' })
  const [showRenewModal, setShowRenewModal] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const [cards, setCards] = useState([]) // ✅ NUEVO: Para validar límite de cards
  const [showLogoutModal, setShowLogoutModal] = useState(false)

  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
  })

  // Marcar cuando el componente está montado en el cliente
  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!isMounted) return

    // Verificar si ya está autenticado
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')

    if (token && userData) {
      const parsedUser = JSON.parse(userData)
      if (parsedUser.storeName === storeName) {
        setUser(parsedUser)
        setIsAuthenticated(true)
        setShowLoginModal(false)
        // Verificar estado del plan y cargar cards
        checkPlanStatus(parsedUser.id)
        loadCards(parsedUser.id) // ✅ NUEVO: Cargar cards
      }
    }
  }, [storeName, isMounted])

  const checkPlanStatus = async (userId) => {
    try {
      console.log('🔍 Verificando plan para userId:', userId)

      const response = await fetch(`/api/auth/check-plan-status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ userId })
      })

      const data = await response.json()
      console.log('📊 Respuesta del servidor:', data)

      if (response.ok) {
        console.log('✅ Plan info recibida:', data.planInfo)
        setPlanInfo(data.planInfo)

        // Actualizar usuario en localStorage
        const updatedUser = { ...user, ...data.user }
        localStorage.setItem('user', JSON.stringify(updatedUser))
        setUser(updatedUser)
      } else {
        console.error('❌ Error en respuesta:', data)
      }
    } catch (error) {
      console.error('❌ Error al verificar plan:', error)
    }
  }

  // ✅ NUEVO: Función para cargar cards del usuario
  const loadCards = async (userId) => {
    try {
      const token = localStorage.getItem('token')

      if (!token || !userId) {
        console.error('❌ No hay token o userId')
        return
      }

      const response = await fetch(`/api/cards?userId=${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setCards(data)
      }
    } catch (error) {
      console.error('❌ Load cards error:', error)
    }
  }

  const handleLoginChange = (e) => {
    const { name, value } = e.target
    setLoginData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handlePasswordChange = (e) => {
    setLoginData(prev => ({
      ...prev,
      password: e.target.value
    }))
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setAlert({ show: false, type: '', message: '' })

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...loginData,
          storeName: storeName,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))

        setUser(data.user)
        setIsAuthenticated(true)
        setShowLoginModal(false)

        // Verificar plan y cargar cards después del login
        checkPlanStatus(data.user.id)
        loadCards(data.user.id) // ✅ NUEVO

        setAlert({
          show: true,
          type: 'success',
          message: '¡Bienvenido a tu panel de administración!'
        })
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

  const handleLogout = () => {
    setShowLogoutModal(true) // ✅ Solo abre el modal
  }

  const confirmLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setIsAuthenticated(false)
    setShowLogoutModal(false)

    // ✅ Redirigir a la página pública
    router.push(`/${storeName}`)
  }

  const cancelLogout = () => {
    setShowLogoutModal(false) // ✅ Solo cierra el modal
  }
  const handleRenewRequest = () => {
    setShowRenewModal(true)
  }

  const handleRenewSubmit = (data) => {
    setAlert({
      show: true,
      type: 'success',
      message: 'Solicitud enviada exitosamente. El administrador la revisará pronto.'
    })
  }

  const navigateToUpgrade = () => {
    router.push('/upgrade')
  }

  const navigateToEditStore = () => {
    router.push(`/${storeName}/admin/edit-store`)
  }

  // ✅ MODIFICADO: Validar límite antes de redirigir
  const navigateToNewCard = () => {
    const maxCards = user?.planType === 'free' ? 3 : 10
    if (cards.length >= maxCards) {
      setAlert({
        show: true,
        type: 'warning',
        message: user?.planType === 'free'
          ? 'Has alcanzado el límite de 3 cards del plan GRATUITO. Elimina una card para crear otra, o actualiza a plan FULL para tener hasta 10 cards.'
          : 'Has alcanzado el límite máximo de 10 cards. Elimina una card para crear otra.'
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    router.push(`/${storeName}/admin/new-card`)
  }

  const navigateToPublicStore = () => {
    if (storeName) {
      window.open(`/${storeName}`, '_blank', 'noopener,noreferrer')
    }
  }

  // Pantalla de cuenta bloqueada
  const BlockedAccountScreen = () => (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={8} lg={6}>
          <Card className="card-custom text-center">
            <Card.Body className="py-5">
              <div className="mb-4">
                <i
                  className="bi bi-exclamation-circle"
                  style={{ fontSize: '5rem', color: '#ef4444' }}
                ></i>
              </div>
              <h2 className="text-light mb-3">Plan Expirado</h2>
              <p className="text-muted mb-4" style={{ fontSize: '1.1rem' }}>
                {user?.planType === 'free' ? (
                  <>
                    Tu periodo de prueba gratuito de 7 días ha finalizado.
                    <br />
                    Para continuar usando tu tienda, actualiza a la versión Full.
                  </>
                ) : (
                  <>
                    Tu plan Full de 30 días ha expirado.
                    <br />
                    Renueva tu plan para continuar editando y mostrando tu tienda.
                  </>
                )}
              </p>

              <div className="d-grid gap-3">
                {user?.planType === 'free' ? (
                  <Button
                    size="lg"
                    onClick={navigateToUpgrade}
                    style={{
                      backgroundColor: 'var(--primary-color)',
                      borderColor: 'var(--primary-color)',
                      padding: '1rem 2rem'
                    }}
                  >
                    <i className="bi bi-star me-2"></i>
                    Activar Versión Full
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    onClick={handleRenewRequest}
                    style={{
                      backgroundColor: 'var(--primary-color)',
                      borderColor: 'var(--primary-color)',
                      padding: '1rem 2rem'
                    }}
                  >
                    <i className="bi bi-arrow-repeat me-2"></i>
                    Renovar Versión Full
                  </Button>
                )}

                <Button
                  variant="outline-secondary"
                  size="lg"
                  onClick={handleLogout}
                >
                  <i className="bi bi-box-arrow-right me-2"></i>
                  Cerrar Sesión
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )

  // Alerta de días restantes
  const PlanExpirationAlert = () => {
    if (!planInfo || planInfo.daysRemaining > 7) return null

    const isUrgent = planInfo.daysRemaining <= 3
    const isFree = user?.planType === 'free'

    return (
      <Alert
        type={isUrgent ? 'error' : 'warning'}
        message={
          <div className="alert-upgrade-container">
            <div className="alert-upgrade-content">
              <div className="alert-upgrade-text">
                <strong>
                  {isFree ? '⏰ Prueba gratuita:' : '⏰ Plan Full:'} Te quedan {planInfo.daysRemaining} día{planInfo.daysRemaining !== 1 ? 's' : ''}
                </strong>
                <p className="mb-0 mt-1" style={{ fontSize: '0.95rem' }}>
                  {isFree
                    ? 'Actualiza a la versión Full para seguir usando tu tienda después del periodo de prueba.'
                    : 'Renueva tu plan antes de que expire para mantener tu tienda activa.'
                  }
                </p>
              </div>
              <Button
                size="sm"
                onClick={isFree ? navigateToUpgrade : handleRenewRequest}
                className="btn-upgrade-alert"
                style={{
                  backgroundColor: isUrgent ? '#ef4444' : 'var(--primary-color)',
                  borderColor: isUrgent ? '#ef4444' : 'var(--primary-color)',
                }}
              >
                {isFree ? '⭐ Actualizar a Full Ahora' : '🔄 Renovar Ahora'}
              </Button>
            </div>
          </div>
        }
        dismissible={false}
      />
    )
  }

  // Modal de login
  const LoginModal = () => (
    <Modal
      show={showLoginModal}
      backdrop="static"
      keyboard={false}
      centered
    >
      <Modal.Header style={{ backgroundColor: 'var(--darker-bg)', borderColor: 'var(--border-color)' }}>
        <Modal.Title className="text-light">
          <i className="bi bi-lock me-2"></i>
          Acceso de Administrador
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ backgroundColor: 'var(--dark-bg)' }}>
        <div className="text-center mb-4">
          <p className="text-muted">
            Ingresa tus credenciales para administrar <strong style={{ color: 'var(--primary-color)' }}>{storeName}</strong>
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

        <Form onSubmit={handleLogin}>
          <Form.Group className="mb-3">
            <Form.Label className="text-light">Email</Form.Label>
            <Form.Control
              type="email"
              name="email"
              value={loginData.email}
              onChange={handleLoginChange}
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
              value={loginData.password}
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
            className="btn-primary-custom w-100"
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
        </Form>

        <div className="text-center mt-3">
          <Button
            variant="link"
            onClick={navigateToPublicStore}
            className="text-muted text-decoration-none"
          >
            <i className="bi bi-arrow-left me-1"></i>
            Volver a la tienda pública
          </Button>
        </div>
      </Modal.Body>
    </Modal>
  )

  // No renderizar nada hasta que esté montado en el cliente
  if (!isMounted) {
    return (
      <Layout title={`Admin - ${storeName || 'Cargando...'}`}>
        <Container className="py-5">
          <div className="text-center">
            <LoadingSpinner text="Cargando..." />
          </div>
        </Container>
      </Layout>
    )
  }

  if (!isAuthenticated) {
    return (
      <Layout title={`Admin - ${storeName}`}>
        <LoginModal />
        <Container className="py-5">
          <div className="text-center">
            <LoadingSpinner text="Verificando acceso..." />
          </div>
        </Container>
      </Layout>
    )
  }

  // Si el usuario está bloqueado, mostrar pantalla especial
  if (user?.isBlocked) {
    return (
      <Layout title={`Plan Expirado - ${storeName}`}>
        <BlockedAccountScreen />
        {showRenewModal && (
          <RenewRequestModal
            isOpen={showRenewModal}
            onClose={() => setShowRenewModal(false)}
            onSubmit={handleRenewSubmit}
            userEmail={user?.email}
            storeName={storeName}
          />
        )}
      </Layout>
    )
  }

  // ✅ Calcular si alcanzó el límite de cards
  const maxCards = user?.planType === 'free' ? 3 : 10
  const hasReachedLimit = cards.length >= maxCards

  return (
    <Layout title={`Panel Admin - ${user?.storeTitle || storeName}`}>
      <Container className="py-4">
        {/* Alerta de días restantes */}
        {planInfo && <PlanExpirationAlert />}

        {/* ✅ NUEVO: Alerta de límite de cards alcanzado */}
        {hasReachedLimit && (
          <Alert
            type="warning"
            message={
              user?.planType === 'free'
                ? `Has alcanzado el límite de ${maxCards} cards del plan GRATUITO. Elimina una card para crear otra, o actualiza a plan FULL para tener hasta 10 cards.`
                : `Has alcanzado el límite máximo de ${maxCards} cards. Elimina una card para poder crear una nueva.`
            }
            dismissible={false}
          />
        )}

        {/* Header del panel */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="h2 text-light fw-bold mb-1">
              <i className="bi bi-gear me-2" style={{ color: 'var(--primary-color)' }}></i>
              Panel de Administración
            </h1>
            <p className="text-muted mb-0">{user?.storeTitle || storeName}</p>
          </div>
          <Button
            variant="outline-danger"
            size="sm"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-right me-1"></i>
            Salir
          </Button>
        </div>

        {alert.show && (
          <Alert
            type={alert.type}
            message={alert.message}
            dismissible
            onClose={() => setAlert({ show: false, type: '', message: '' })}
          />
        )}

        {/* Información de permisos y plan */}
        <Card className="card-custom mb-4">
          <Card.Body>
            <Row>
              <Col md={8}>
                <div className="d-flex align-items-center">
                  {user?.isEditingEnabled ? (
                    <>
                      <i className="bi bi-check-circle-fill text-success me-3" style={{ fontSize: '1.5rem' }}></i>
                      <div>
                        <h6 className="text-light mb-1">Permisos de edición activos</h6>
                        <p className="text-muted mb-0">
                          Plan {user?.planType === 'free' ? 'Gratuito' : 'Full'} •
                          Te restan <strong>{planInfo?.daysRemaining || 0} días</strong> de uso
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <i className="bi bi-exclamation-triangle-fill text-warning me-3" style={{ fontSize: '1.5rem' }}></i>
                      <div>
                        <h6 className="text-light mb-1">Sin permisos de edición</h6>
                        <p className="text-muted mb-0">
                          Contacta al administrador para solicitar permisos de edición
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Acciones principales */}
        <Row className="g-4 mb-4">
          <Col md={6} lg={4}>
            <Card className="card-custom h-100 text-center">
              <Card.Body className="d-flex flex-column justify-content-center py-4">
                <div className="mb-3">
                  <i
                    className="bi bi-eye"
                    style={{ fontSize: '3rem', color: 'var(--accent-color)' }}
                  ></i>
                </div>
                <h5 className="text-light mb-2">Ver Tienda</h5>
                <p className="text-muted mb-3">
                  Mira cómo ven tu tienda tus clientes
                </p>
                <Button
                  className="btn-primary-custom mt-auto"
                  onClick={navigateToPublicStore}
                >
                  <i className="bi bi-eye me-2"></i>
                  Ver Tienda
                </Button>
              </Card.Body>
            </Card>
          </Col>

          <Col md={6} lg={4}>
            <Card className="card-custom h-100 text-center">
              <Card.Body className="d-flex flex-column justify-content-center py-4">
                <div className="mb-3">
                  <i
                    className="bi bi-gear"
                    style={{ fontSize: '3rem', color: 'var(--secondary-color)' }}
                  ></i>
                </div>
                <h5 className="text-light mb-2">Configurar Tienda</h5>
                <p className="text-muted mb-3">
                  Edita header, footer y datos generales
                </p>
                <Button
                  className="btn-secondary-custom mt-auto"
                  onClick={navigateToEditStore}
                  disabled={!user?.isEditingEnabled}
                >
                  <i className="bi bi-gear me-2"></i>
                  Editar Tienda
                </Button>
              </Card.Body>
            </Card>
          </Col>

          <Col md={6} lg={4}>
            <Card className="card-custom h-100 text-center">
              <Card.Body className="d-flex flex-column justify-content-center py-4">
                <div className="mb-3">
                  <i
                    className="bi bi-plus-circle"
                    style={{ fontSize: '3rem', color: 'var(--success-color)' }}
                  ></i>
                </div>
                <h5 className="text-light mb-2">Nueva Card</h5>
                <p className="text-muted mb-3">
                  Agrega un nuevo producto o servicio
                </p>
                <Button
                  className="mt-auto"
                  onClick={navigateToNewCard}
                  disabled={!user?.isEditingEnabled || hasReachedLimit}
                  style={{
                    backgroundColor: 'var(--success-color)',
                    borderColor: 'var(--success-color)',
                    color: '#ffffff',
                    padding: '0.75rem 1.5rem',
                    fontSize: '1rem',
                    fontWeight: '500',
                    border: '1px solid',
                    borderRadius: '0.375rem',
                    transition: 'all 0.2s ease-in-out',
                    width: '100%',
                    opacity: (!user?.isEditingEnabled || hasReachedLimit) ? 0.5 : 1,
                    cursor: (!user?.isEditingEnabled || hasReachedLimit) ? 'not-allowed' : 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    if (!e.target.disabled) {
                      e.target.style.backgroundColor = '#16a34a'
                      e.target.style.borderColor = '#16a34a'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!e.target.disabled) {
                      e.target.style.backgroundColor = 'var(--success-color)'
                      e.target.style.borderColor = 'var(--success-color)'
                    }
                  }}
                >
                  <i className="bi bi-plus-circle me-2"></i>
                  Nueva Card
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Información de la cuenta */}
        <Card className="card-custom">
          <Card.Header style={{ backgroundColor: 'var(--darker-bg)', borderColor: 'var(--border-color)' }}>
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="text-light mb-0">
                <i className="bi bi-info-circle me-2"></i>
                Información de la Tienda
              </h5>
              <AddStoreButton
                currentStoreCount={1}
                maxStores={1}
              />
            </div>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col md={6}>
                <div className="mb-3">
                  <strong className="text-light">Nombre:</strong>
                  <p className="text-muted mb-0">{user?.storeTitle}</p>
                </div>
                <div className="mb-3">
                  <strong className="text-light">Contacto:</strong>
                  <p className="text-muted mb-0">{user?.email}</p>
                </div>
              </Col>
              <Col md={6}>
                <div className="mb-3">
                  <strong className="text-light">URL de la tienda:</strong>
                  <p className="text-muted mb-0">
                    <a
                      href={`/${storeName}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--primary-color)' }}
                    >
                      /{storeName}
                    </a>
                  </p>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      </Container>

      {
        showRenewModal && (
          <RenewRequestModal
            isOpen={showRenewModal}
            onClose={() => setShowRenewModal(false)}
            onSubmit={handleRenewSubmit}
            userEmail={user?.email}
            storeName={storeName}
          />
        )
      }

      {/* ✅ NUEVO: Modal de confirmación de logout */}
      <Modal show={showLogoutModal} onHide={cancelLogout} centered>
        <Modal.Header 
          closeButton 
          style={{ 
            backgroundColor: 'var(--darker-bg)', 
            borderColor: 'var(--border-color)' 
          }}
        >
          <Modal.Title className="text-light">
            <i className="bi bi-box-arrow-right me-2"></i>
            Confirmar Salida
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: 'var(--dark-bg)' }}>
          <p className="text-light mb-0">
            ¿Realmente deseas cerrar sesión y salir del panel de administración?
          </p>
        </Modal.Body>
        <Modal.Footer style={{ backgroundColor: 'var(--dark-bg)', borderColor: 'var(--border-color)' }}>
          <Button
            variant="outline-secondary"
            onClick={cancelLogout}
            style={{ borderColor: 'var(--border-color)', color: 'var(--gray-text)' }}
          >
            No, quedarme
          </Button>
          <Button
            variant="danger"
            onClick={confirmLogout}
            style={{ backgroundColor: 'var(--danger-color)', borderColor: 'var(--danger-color)' }}
          >
            <i className="bi bi-box-arrow-right me-2"></i>
            Sí, salir
          </Button>
        </Modal.Footer>
      </Modal>
      
    </Layout >
  )
}