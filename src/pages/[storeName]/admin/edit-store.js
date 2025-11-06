import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { Container, Row, Col, Card, Form, Button, Modal, Tab, Tabs } from 'react-bootstrap'
import Layout from '../../../components/layout/Layout'
import ProductCard from '../../../components/store/ProductCard'
import Alert from '../../../components/common/Alert'
import LoadingSpinner from '../../../components/common/LoadingSpinner'

// Función helper para scroll suave al inicio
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

export default function EditStorePage() {
  const router = useRouter()
  const { storeName } = router.query
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [uploadingHeader, setUploadingHeader] = useState(false)
  const [alert, setAlert] = useState({ show: false, type: '', message: '' })
  const [cards, setCards] = useState([])
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [cardToDelete, setCardToDelete] = useState(null)
  const [isMounted, setIsMounted] = useState(false)

  const [storeData, setStoreData] = useState({
    storeTitle: '',
    storeDescription: '',
    headerImage: '',
    instagramUrl: '',
    facebookUrl: '',
    whatsappNumber: '',
    websiteUrl: '',
  })

  // Marcar cuando está montado
  useEffect(() => {
    setIsMounted(true)
  }, [])

  // ✅ Verificar autenticación y cargar datos iniciales
  useEffect(() => {
    if (!isMounted) return

    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')

    if (!token || !userData) {
      router.push(`/${storeName}/admin`)
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.storeName !== storeName) {
      router.push(`/${storeName}/admin`)
      return
    }

    setUser(parsedUser)
    loadStoreData()
    loadCards()
  }, [storeName, router, isMounted])

  // ✅ NUEVO: Recargar cards automáticamente cuando se vuelve a la página
  useEffect(() => {
    if (!isMounted || !user) return

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log('🔄 Página visible - Recargando cards...')
        loadCards()
      }
    }

    const handleFocus = () => {
      console.log('🔄 Ventana enfocada - Recargando cards...')
      loadCards()
    }

    // Escuchar cuando la página se vuelve visible
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('focus', handleFocus)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', handleFocus)
    }
  }, [isMounted, user])

  const loadStoreData = async () => {
    try {
      const response = await fetch(`/api/store/${storeName}`)
      const data = await response.json()

      if (response.ok) {
        setStoreData({
          storeTitle: data.storeTitle || '',
          storeDescription: data.storeDescription || '',
          headerImage: data.headerImage || '',
          instagramUrl: data.instagramUrl || '',
          facebookUrl: data.facebookUrl || '',
          whatsappNumber: data.whatsappNumber || '',
          websiteUrl: data.websiteUrl || '',
        })
      }
    } catch (error) {
      console.error('Load store data error:', error)
    }
  }

  // ✅ VERSIÓN CORREGIDA con userId
  const loadCards = async () => {
    try {
      const token = localStorage.getItem('token')
      const userData = localStorage.getItem('user')

      if (!token || !userData) {
        console.error('❌ No hay token o userData')
        return
      }

      const parsedUser = JSON.parse(userData)
      console.log('👤 Usuario:', parsedUser.email, 'ID:', parsedUser.id)

      // ✅ Enviar userId en el query
      const response = await fetch(`/api/cards?userId=${parsedUser.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      console.log('📡 Response status:', response.status)

      if (response.ok) {
        const data = await response.json()
        console.log('📊 Cards recibidas:', data.length, data)
        setCards(data)

        // ✅ Actualizar contador en localStorage
        const updatedUser = {
          ...parsedUser,
          cardsCount: data.length
        }
        localStorage.setItem('user', JSON.stringify(updatedUser))
        setUser(updatedUser)
      } else {
        const errorData = await response.json()
        console.error('❌ Error en response:', errorData)
      }
    } catch (error) {
      console.error('❌ Load cards error:', error)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setStoreData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleHeaderImageUpload = async (file) => {
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setAlert({
        show: true,
        type: 'error',
        message: 'Por favor selecciona un archivo de imagen válido'
      })
      scrollToTop()
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setAlert({
        show: true,
        type: 'error',
        message: 'La imagen es demasiado grande. Máximo 2MB.'
      })
      scrollToTop()
      return
    }

    setUploadingHeader(true)

    try {
      const base64 = await new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.readAsDataURL(file)
      })

      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          image: base64,
          type: 'header'
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setStoreData(prev => ({
          ...prev,
          headerImage: data.url
        }))
        setAlert({
          show: true,
          type: 'success',
          message: 'Imagen de header subida exitosamente'
        })
        scrollToTop()
      } else {
        setAlert({
          show: true,
          type: 'error',
          message: data.error || 'Error subiendo la imagen'
        })
        scrollToTop()
      }
    } catch (error) {
      console.error('Upload error:', error)
      setAlert({
        show: true,
        type: 'error',
        message: 'Error subiendo la imagen'
      })
      scrollToTop()
    } finally {
      setUploadingHeader(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setAlert({ show: false, type: '', message: '' })

    try {
      const response = await fetch('/api/store/update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(storeData),
      })

      const data = await response.json()

      if (response.ok) {
        setAlert({
          show: true,
          type: 'success',
          message: '¡Tienda actualizada exitosamente!'
        })
        scrollToTop()

        const currentUser = JSON.parse(localStorage.getItem('user'))
        const updatedUser = { ...currentUser, storeTitle: storeData.storeTitle }
        localStorage.setItem('user', JSON.stringify(updatedUser))
        setUser(updatedUser)
      } else {
        setAlert({
          show: true,
          type: 'error',
          message: data.error || 'Error actualizando la tienda'
        })
        scrollToTop()
      }
    } catch (error) {
      console.error('Update store error:', error)
      setAlert({
        show: true,
        type: 'error',
        message: 'Error de conexión. Inténtalo nuevamente.'
      })
      scrollToTop()
    } finally {
      setLoading(false)
    }
  }

  const handleEditCard = (cardId) => {
    router.push(`/${storeName}/admin/edit-card/${cardId}`)
  }

  const handleDeleteCard = (cardId) => {
    setCardToDelete(cardId)
    setShowDeleteModal(true)
  }

  const confirmDeleteCard = async () => {
    if (!cardToDelete) return

    try {
      const response = await fetch(`/api/cards/${cardToDelete}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      })

      if (response.ok) {
        // ✅ Recargar cards después de eliminar para actualizar el contador
        await loadCards()

        setAlert({
          show: true,
          type: 'success',
          message: 'Card eliminada exitosamente'
        })
        scrollToTop()
      } else {
        const data = await response.json()
        setAlert({
          show: true,
          type: 'error',
          message: data.error || 'Error eliminando la card'
        })
        scrollToTop()
      }
    } catch (error) {
      console.error('Delete card error:', error)
      setAlert({
        show: true,
        type: 'error',
        message: 'Error eliminando la card'
      })
      scrollToTop()
    } finally {
      setShowDeleteModal(false)
      setCardToDelete(null)
    }
  }

  const handleBackToPanel = () => {
    router.push(`/${storeName}/admin`)
  }

  const handleNewCard = () => {
    // ✅ Validar límite antes de redirigir
    const maxCards = user?.planType === 'free' ? 3 : 10
    if (cards.length >= maxCards) {
      setAlert({
        show: true,
        type: 'warning',
        message: user?.planType === 'free'
          ? 'Alcanzaste el límite de 3 cards. Elimina una card para crear otra, o actualiza a plan FULL.'
          : 'Alcanzaste el límite máximo de 10 cards. Elimina una card para crear otra.'
      })
      scrollToTop()
      return
    }

    router.push(`/${storeName}/admin/new-card`)
  }

  // No renderizar hasta que esté montado
  if (!isMounted) {
    return (
      <Layout title="Cargando...">
        <Container className="py-5">
          <LoadingSpinner text="Cargando..." />
        </Container>
      </Layout>
    )
  }

  if (!user) {
    return (
      <Layout title="Cargando...">
        <Container className="py-5">
          <LoadingSpinner text="Verificando acceso..." />
        </Container>
      </Layout>
    )
  }
  // ✅ Calcular si alcanzó el límite
  const maxCards = user?.planType === 'free' ? 3 : 10
  const hasReachedLimit = cards.length >= maxCards

  return (
    <Layout title={`Editar Tienda - ${user.storeTitle}`}>
      <Container className="py-4">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <Button
              variant="outline-primary"
              onClick={handleBackToPanel}
              className="mb-2"
            >
              <i className="bi bi-arrow-left me-2"></i>
              Volver al Panel Admin
            </Button>
            <h1 className="h2 text-light fw-bold mb-0">
              <i className="bi bi-gear me-2" style={{ color: 'var(--secondary-color)' }}></i>
              Editar Tienda
            </h1>
          </div>
        </div>

        {alert.show && (
          <Alert
            type={alert.type}
            message={alert.message}
            dismissible
            onClose={() => setAlert({ show: false, type: '', message: '' })}
          />
        )}

        <Tabs defaultActiveKey="general" className="mb-4">
          {/* Configuración General */}
          <Tab eventKey="general" title={
            <span>
              <i className="bi bi-gear me-2"></i>
              Configuración General
            </span>
          }>
            <Card className="card-custom">
              <Card.Body className="p-4">
                <Form onSubmit={handleSubmit}>
                  {/* Información básica */}
                  <Row className="mb-4">
                    <Col>
                      <h5 className="text-light fw-semibold mb-3">
                        <i className="bi bi-info-circle me-2"></i>
                        Información Básica
                      </h5>
                    </Col>
                  </Row>

                  <Row className="mb-4">
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label className="text-light fw-semibold">
                          Título de la Tienda <span className="text-danger">*</span>
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="storeTitle"
                          value={storeData.storeTitle}
                          onChange={handleInputChange}
                          placeholder="Nombre de tu tienda"
                          required
                          className="form-control-custom"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label className="text-light fw-semibold">
                          Descripción (opcional)
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="storeDescription"
                          value={storeData.storeDescription}
                          onChange={handleInputChange}
                          placeholder="Breve descripción de tu tienda"
                          className="form-control-custom"
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  {/* Header Image */}
                  <div className="mb-4">
                    <h5 className="text-light fw-semibold mb-3">
                      <i className="bi bi-image me-2"></i>
                      Logo / Imagen de Header
                    </h5>

                    <Row>
                      <Col md={6}>
                        <div className="image-upload-area">
                          {storeData.headerImage ? (
                            <div className="text-center">
                              <img
                                src={storeData.headerImage}
                                alt="Header"
                                className="img-fluid rounded mb-2"
                                style={{ maxHeight: '200px', objectFit: 'cover' }}
                              />
                              <p className="text-success small mb-2">
                                <i className="bi bi-check-circle me-1"></i>
                                Imagen de header configurada
                              </p>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => setStoreData(prev => ({ ...prev, headerImage: '' }))}
                              >
                                <i className="bi bi-trash me-1"></i>
                                Eliminar
                              </Button>
                            </div>
                          ) : (
                            <div className="text-center">
                              {uploadingHeader ? (
                                <LoadingSpinner size="sm" text="Subiendo imagen..." />
                              ) : (
                                <>
                                  <i className="bi bi-cloud-upload text-muted mb-2" style={{ fontSize: '2rem' }}></i>
                                  <p className="text-muted mb-2">Subir Logo / Header</p>
                                  <Form.Control
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                      const file = e.target.files[0]
                                      if (file) handleHeaderImageUpload(file)
                                    }}
                                    className="form-control-custom"
                                  />
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </Col>
                      <Col md={6}>
                        <div className="p-3 rounded" style={{ backgroundColor: 'var(--darker-bg)' }}>
                          <h6 className="text-light mb-2">
                            <i className="bi bi-info-circle me-1"></i>
                            Consejos para el header
                          </h6>
                          <ul className="text-muted small mb-0">
                            <li>Usa imágenes cuadradas (1:1) para mejor visualización</li>
                            <li>Resolución recomendada: 400x400 píxeles</li>
                            <li>Tamaño máximo: 2MB</li>
                            <li>Si no subes imagen, se mostrará solo el título</li>
                            <li>Formatos soportados: JPG, PNG, WEBP</li>
                          </ul>
                        </div>
                      </Col>
                    </Row>
                  </div>

                  {/* Redes Sociales */}
                  <div className="mb-4">
                    <h5 className="text-light fw-semibold mb-3">
                      <i className="bi bi-share me-2"></i>
                      Redes Sociales
                    </h5>

                    <Row className="g-3">
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label className="text-light">
                            <i className="bi bi-instagram me-1" style={{ color: '#E4405F' }}></i>
                            Instagram
                          </Form.Label>
                          <Form.Control
                            type="text"
                            name="instagramUrl"
                            value={storeData.instagramUrl}
                            onChange={handleInputChange}
                            placeholder="usuario_instagram o URL completa"
                            className="form-control-custom"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label className="text-light">
                            <i className="bi bi-facebook me-1" style={{ color: '#1877F2' }}></i>
                            Facebook
                          </Form.Label>
                          <Form.Control
                            type="text"
                            name="facebookUrl"
                            value={storeData.facebookUrl}
                            onChange={handleInputChange}
                            placeholder="usuario_facebook o URL completa"
                            className="form-control-custom"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label className="text-light">
                            <i className="bi bi-whatsapp me-1" style={{ color: '#25D366' }}></i>
                            WhatsApp
                          </Form.Label>
                          <Form.Control
                            type="text"
                            name="whatsappNumber"
                            value={storeData.whatsappNumber}
                            onChange={handleInputChange}
                            placeholder="549111234567 (con código de país)"
                            className="form-control-custom"
                          />
                          <Form.Text className="text-muted">
                            Incluye código de país. Ej: 549111234567
                          </Form.Text>
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label className="text-light">
                            <i className="bi bi-globe me-1" style={{ color: 'var(--accent-color)' }}></i>
                            Sitio Web
                          </Form.Label>
                          <Form.Control
                            type="text"
                            name="websiteUrl"
                            value={storeData.websiteUrl}
                            onChange={handleInputChange}
                            placeholder="www.misitioweb.com"
                            className="form-control-custom"
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <div className="p-3 rounded mt-3" style={{ backgroundColor: 'var(--darker-bg)' }}>
                      <small className="text-muted">
                        <i className="bi bi-info-circle me-1"></i>
                        <strong>Nota:</strong> Solo se mostrarán los botones de las redes sociales que completes.
                        Si dejas un campo vacío, ese botón no aparecerá en tu tienda.
                      </small>
                    </div>
                  </div>

                  {/* Botón guardar */}
                  <div className="d-grid">
                    <Button
                      type="submit"
                      className="btn-secondary-custom py-3"
                      disabled={loading || uploadingHeader}
                    >
                      {loading ? (
                        <LoadingSpinner size="sm" text="" />
                      ) : (
                        <>
                          <i className="bi bi-check-circle me-2"></i>
                          Guardar Configuración
                        </>
                      )}
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
          </Tab>

          {/* ✅ Gestión de Cards - ACTUALIZADO */}
          <Tab eventKey="cards" title={
            <span>
              <i className="bi bi-grid-3x3-gap me-2"></i>
              Mis Cards ({cards.length}/{maxCards})
            </span>
          }>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4 className="text-light mb-0">
                <i className="bi bi-grid-3x3-gap me-2"></i>
                Gestión de Cards
              </h4>
              <Button
                style={{
                  backgroundColor: 'var(--success-color)',
                  borderColor: 'var(--success-color)',
                  opacity: hasReachedLimit ? 0.5 : 1,
                  cursor: hasReachedLimit ? 'not-allowed' : 'pointer'
                }}
                onClick={handleNewCard}
                disabled={hasReachedLimit}
              >
                <i className="bi bi-plus-circle me-2"></i>
                Nueva Card
              </Button>
            </div>

            {/* ✅ Mensaje de límite alcanzado */}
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

            {cards.length > 0 ? (
              <Row className="g-3">
                {cards.map((card) => (
                  <Col key={card.id} xs={12} sm={6} lg={4}>
                    <ProductCard
                      card={card}
                      storeName={storeName}
                      isPreview={false}
                      showEditButtons={true}
                      onEdit={handleEditCard}
                      onDelete={handleDeleteCard}
                    />
                  </Col>
                ))}
              </Row>
            ) : (
              <Card className="card-custom">
                <Card.Body className="text-center py-5">
                  <i
                    className="bi bi-box text-muted mb-3"
                    style={{ fontSize: '3rem' }}
                  ></i>
                  <h5 className="text-light mb-3">No tienes cards creadas</h5>
                  <p className="text-muted mb-4">
                    Crea tu primera card para mostrar tus productos o servicios
                  </p>
                  <Button
                    style={{ backgroundColor: 'var(--success-color)', borderColor: 'var(--success-color)' }}
                    onClick={handleNewCard}
                  >
                    <i className="bi bi-plus-circle me-2"></i>
                    Crear mi primera card
                  </Button>
                </Card.Body>
              </Card>
            )}
          </Tab>
        </Tabs>

        {/* Modal de confirmación de eliminación */}
        <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
          <Modal.Header
            closeButton
            style={{ backgroundColor: 'var(--darker-bg)', borderColor: 'var(--border-color)' }}
          >
            <Modal.Title className="text-light">
              <i className="bi bi-exclamation-triangle me-2 text-warning"></i>
              Confirmar Eliminación
            </Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ backgroundColor: 'var(--dark-bg)' }}>
            <p className="text-light">
              ¿Estás seguro de que quieres eliminar esta card? Esta acción no se puede deshacer.
            </p>
          </Modal.Body>
          <Modal.Footer style={{ backgroundColor: 'var(--dark-bg)', borderColor: 'var(--border-color)' }}>
            <Button
              variant="outline-secondary"
              onClick={() => setShowDeleteModal(false)}
              style={{ borderColor: 'var(--border-color)', color: 'var(--gray-text)' }}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={confirmDeleteCard}
            >
              <i className="bi bi-trash me-1"></i>
              Eliminar Card
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </Layout>
  )
}