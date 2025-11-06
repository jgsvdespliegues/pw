import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap'
import Layout from '../../../components/layout/Layout'
import Alert from '../../../components/common/Alert'
import LoadingSpinner from '../../../components/common/LoadingSpinner'

export default function NewCardPage() {
  const router = useRouter()
  const { storeName } = router.query
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [uploadingImages, setUploadingImages] = useState({ img1: false, img2: false, img3: false })
  const [alert, setAlert] = useState({ show: false, type: '', message: '' })
  const [isMounted, setIsMounted] = useState(false) // NUEVO

  const [cardData, setCardData] = useState({
    title: '',
    description: '',
    image1: '',
    image2: '',
    image3: '',
  })

  const [imageFiles, setImageFiles] = useState({
    image1: null,
    image2: null,
    image3: null,
  })

  // NUEVO: Marcar cuando está montado
  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!isMounted) return // NUEVO: No ejecutar en el servidor

    // Verificar autenticación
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
  }, [storeName, router, isMounted]) // NUEVO: Agregado isMounted

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setCardData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleImageUpload = async (file, imageKey) => {
    if (!file) return

    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      setAlert({
        show: true,
        type: 'error',
        message: 'Por favor selecciona un archivo de imagen válido'
      })
      return
    }

    // Validar tamaño (máximo 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setAlert({
        show: true,
        type: 'error',
        message: 'La imagen es demasiado grande. Máximo 2MB.'
      })
      return
    }

    setUploadingImages(prev => ({ ...prev, [imageKey]: true }))

    try {
      // Convertir a base64
      const base64 = await new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.readAsDataURL(file)
      })

      // Subir a Cloudinary
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          image: base64,
          type: 'card'
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setCardData(prev => ({
          ...prev,
          [imageKey]: data.url
        }))
        setAlert({
          show: true,
          type: 'success',
          message: 'Imagen subida exitosamente'
        })
      } else {
        setAlert({
          show: true,
          type: 'error',
          message: data.error || 'Error subiendo la imagen'
        })
      }
    } catch (error) {
      console.error('Upload error:', error)
      setAlert({
        show: true,
        type: 'error',
        message: 'Error subiendo la imagen'
      })
    } finally {
      setUploadingImages(prev => ({ ...prev, [imageKey]: false }))
    }
  }

  const handleFileChange = (e, imageKey) => {
    const file = e.target.files[0]
    if (file) {
      setImageFiles(prev => ({ ...prev, [imageKey]: file }))
      handleImageUpload(file, imageKey)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setAlert({ show: false, type: '', message: '' })

    try {
      const response = await fetch('/api/cards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(cardData),
      })

      const data = await response.json()

      if (response.ok) {
        setAlert({
          show: true,
          type: 'success',
          message: '¡Card creada exitosamente!'
        })

        // Redirigir al panel después de 2 segundos
        setTimeout(() => {
          router.push({
            pathname: `/${storeName}/admin/edit-store`,
            query: { refresh: 'true' } // ✅ Indicar que debe recargar
          })
        }, 2000)
      } else {
        setAlert({
          show: true,
          type: 'error',
          message: data.error || 'Error creando la card'
        })
      }
    } catch (error) {
      console.error('Create card error:', error)
      setAlert({
        show: true,
        type: 'error',
        message: 'Error de conexión. Inténtalo nuevamente.'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleClearForm = () => {
    setCardData({
      title: '',
      description: '',
      image1: '',
      image2: '',
      image3: '',
    })
    setImageFiles({
      image1: null,
      image2: null,
      image3: null,
    })
    setAlert({ show: false, type: '', message: '' })
  }

  const handleBackToPanel = () => {
    router.push(`/${storeName}/admin/edit-store`)
  }

  // NUEVO: No renderizar hasta que esté montado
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

  return (
    <Layout title={`Nueva Card - ${user.storeTitle}`}>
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
              Volver al Panel
            </Button>
            <h1 className="h2 text-light fw-bold mb-0">
              <i className="bi bi-plus-circle me-2" style={{ color: 'var(--success-color)' }}></i>
              Nueva Card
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

        <Row className="justify-content-center">
          <Col lg={8}>
            <Card className="card-custom">
              <Card.Header style={{ backgroundColor: 'var(--darker-bg)', borderColor: 'var(--border-color)' }}>
                <h4 className="text-light mb-0">
                  <i className="bi bi-pencil-square me-2"></i>
                  Crear Nueva Card
                </h4>
              </Card.Header>
              <Card.Body className="p-4">
                <Form onSubmit={handleSubmit}>
                  {/* Título */}
                  <Form.Group className="mb-4">
                    <Form.Label className="text-light fw-semibold">
                      Título de la Card <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                      type="text"
                      name="title"
                      value={cardData.title}
                      onChange={handleInputChange}
                      placeholder="Ej: Vinos premium para degustar"
                      required
                      className="form-control-custom"
                    />
                  </Form.Group>

                  {/* Descripción */}
                  <Form.Group className="mb-4">
                    <Form.Label className="text-light fw-semibold">
                      Descripción <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={5}
                      name="description"
                      value={cardData.description}
                      onChange={handleInputChange}
                      placeholder="Describe tu producto o servicio en detalle..."
                      required
                      className="form-control-custom"
                    />
                    <Form.Text className="text-muted">
                      Incluye toda la información importante que quieras que vean tus clientes
                    </Form.Text>
                  </Form.Group>

                  {/* Imágenes */}
                  <div className="mb-4">
                    <h5 className="text-light fw-semibold mb-3">
                      <i className="bi bi-images me-2"></i>
                      Imágenes del Producto
                    </h5>

                    <Row className="g-3">
                      {[1, 2, 3].map((num) => {
                        const imageKey = `image${num}`
                        const isUploading = uploadingImages[`img${num}`]

                        return (
                          <Col md={4} key={num}>
                            <div className="image-upload-area">
                              {cardData[imageKey] ? (
                                <div className="text-center">
                                  <img
                                    src={cardData[imageKey]}
                                    alt={`Imagen ${num}`}
                                    className="img-fluid rounded mb-2"
                                    style={{ maxHeight: '150px', objectFit: 'cover' }}
                                  />
                                  <p className="text-success small mb-2">
                                    <i className="bi bi-check-circle me-1"></i>
                                    Imagen {num} subida
                                  </p>
                                  <Button
                                    variant="outline-danger"
                                    size="sm"
                                    onClick={() => setCardData(prev => ({ ...prev, [imageKey]: '' }))}
                                  >
                                    <i className="bi bi-trash me-1"></i>
                                    Eliminar
                                  </Button>
                                </div>
                              ) : (
                                <div className="text-center">
                                  {isUploading ? (
                                    <LoadingSpinner size="sm" text={`Subiendo imagen ${num}...`} />
                                  ) : (
                                    <>
                                      <i className="bi bi-cloud-upload text-muted mb-2" style={{ fontSize: '2rem' }}></i>
                                      <p className="text-muted mb-2">Subir Imagen {num}</p>
                                      <Form.Control
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleFileChange(e, imageKey)}
                                        className="form-control-custom"
                                      />
                                    </>
                                  )}
                                </div>
                              )}
                            </div>
                          </Col>
                        )
                      })}
                    </Row>

                    <div className="mt-3 p-3 rounded" style={{ backgroundColor: 'var(--darker-bg)' }}>
                      <small className="text-muted">
                        <i className="bi bi-info-circle me-1"></i>
                        <strong>Tip:</strong> Puedes subir hasta 3 imágenes. Tamaño máximo: 2MB por imagen. Las imágenes ayudan a que tus clientes
                        vean mejor tus productos. Formatos: JPG, PNG, WEBP.
                      </small>
                    </div>
                  </div>

                  {/* Botones */}
                  <div className="d-flex gap-3">
                    <Button
                      type="submit"
                      className="flex-grow-1"
                      style={{ backgroundColor: 'var(--success-color)', borderColor: 'var(--success-color)' }}
                      disabled={loading || Object.values(uploadingImages).some(Boolean)}
                    >
                      {loading ? (
                        <LoadingSpinner size="sm" text="" />
                      ) : (
                        <>
                          <i className="bi bi-check-circle me-2"></i>
                          Crear Card
                        </>
                      )}
                    </Button>

                    <Button
                      type="button"
                      variant="outline-secondary"
                      onClick={handleClearForm}
                      disabled={loading}
                      style={{ borderColor: 'var(--border-color)', color: 'var(--gray-text)' }}
                    >
                      <i className="bi bi-trash me-2"></i>
                      Borrar Todo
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