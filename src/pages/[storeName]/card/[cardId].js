import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { Container, Row, Col, Card, Button } from 'react-bootstrap'
import Image from 'next/image'
import Layout from '../../../components/layout/Layout'
import StoreHeader from '../../../components/store/StoreHeader'
import SocialFooter from '../../../components/store/SocialFooter'
import LoadingSpinner from '../../../components/common/LoadingSpinner'
import Alert from '../../../components/common/Alert'

export default function CardDetailPage() {
  const router = useRouter()
  const { storeName, cardId } = router.query
  const [store, setStore] = useState(null)
  const [card, setCard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const currentYear = new Date().getFullYear()

  useEffect(() => {
    if (storeName && cardId) {
      fetchData()
    }
  }, [storeName, cardId])

  const fetchData = async () => {
    try {
      // Obtener datos de la tienda
      const storeResponse = await fetch(`/api/store/${storeName}`)
      const storeData = await storeResponse.json()

      if (!storeResponse.ok) {
        setError(storeData.error || 'Tienda no encontrada')
        return
      }

      // Buscar la card específica
      const foundCard = storeData.cards.find(c => c.id === cardId)
      
      if (!foundCard) {
        setError('Producto no encontrado')
        return
      }

      setStore(storeData)
      setCard(foundCard)
    } catch (error) {
      console.error('Fetch data error:', error)
      setError('Error cargando el producto')
    } finally {
      setLoading(false)
    }
  }

  const handleBackToStore = () => {
    router.push(`/${storeName}`)
  }

  const getAvailableImages = () => {
    const images = []
    if (card.image1) images.push(card.image1)
    if (card.image2) images.push(card.image2)
    if (card.image3) images.push(card.image3)
    return images
  }

  if (loading) {
    return (
      <Layout title="Cargando producto...">
        <Container className="py-5">
          <LoadingSpinner size="lg" text="Cargando producto..." />
        </Container>
      </Layout>
    )
  }

  if (error) {
    return (
      <Layout title="Producto no encontrado">
        <Container className="py-5">
          <Row className="justify-content-center">
            <Col lg={6}>
              <div className="text-center">
                <i 
                  className="bi bi-exclamation-triangle text-warning mb-3" 
                  style={{ fontSize: '4rem' }}
                ></i>
                <h2 className="text-light mb-3">Producto no encontrado</h2>
                <Alert type="error" message={error} />
                <Button 
                  className="btn-primary-custom mt-3"
                  onClick={handleBackToStore}
                >
                  <i className="bi bi-arrow-left me-2"></i>
                  Volver a la tienda
                </Button>
              </div>
            </Col>
          </Row>
        </Container>
      </Layout>
    )
  }

  const availableImages = getAvailableImages()

  return (
    <Layout 
      title={`${card.title} - ${store.storeTitle}`}
      showDevFooter={false}
    >
      <Container className="py-3">
        {/* Header de la tienda */}
        <StoreHeader store={store} />

        {/* Botón volver */}
        <Button
          variant="outline-secondary"
          className="mb-4"
          onClick={handleBackToStore}
          style={{ 
            borderColor: 'var(--border-color)',
            color: 'var(--gray-text)'
          }}
        >
          <i className="bi bi-arrow-left me-2"></i>
          Volver a la tienda
        </Button>

        {/* Detalle del producto */}
        <Card className="card-custom shadow-lg">
          <Card.Body className="p-4">
            {/* Título */}
            <h1 className="h2 fw-bold mb-4 text-center" style={{ color: '#f1f5f9' }}>
              {card.title}
            </h1>

            {/* Imágenes */}
            {availableImages.length > 0 && (
              <Row className="g-3 mb-4">
                {availableImages.map((image, index) => (
                  <Col key={index} xs={12} md={availableImages.length === 1 ? 12 : 6} lg={4}>
                    <div 
                      style={{ 
                        position: 'relative', 
                        width: '100%', 
                        height: '300px',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        backgroundColor: '#f8f9fa',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Image
                        src={image}
                        alt={`${card.title} - Imagen ${index + 1}`}
                        fill
                        className="object-fit-contain"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        style={{ padding: '12px' }}
                      />
                    </div>
                  </Col>
                ))}
              </Row>
            )}

            {/* Descripción */}
            <div className="mb-4">
              <h3 className="h5 fw-semibold mb-3" style={{ color: '#f1f5f9' }}>
                <i className="bi bi-info-circle me-2"></i>
                Descripción
              </h3>
              <div 
                style={{ 
                  lineHeight: '1.7',
                  fontSize: '1.1rem',
                  whiteSpace: 'pre-wrap',
                  color: '#cbd5e1'
                }}
              >
                {card.description}
              </div>
            </div>

            {/* Información adicional */}
            <div className="border-top pt-4" style={{ borderColor: 'var(--border-color)' }}>
              <Row>
                <Col md={6}>
                  <div className="text-center">
                    <i className="bi bi-calendar3 me-2" style={{ color: '#94a3b8' }}></i>
                    <small style={{ color: '#94a3b8' }}>
                      Publicado el {new Date(card.createdAt).toLocaleDateString('es-ES')}
                    </small>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="text-center">
                    <i className="bi bi-shop me-2" style={{ color: '#94a3b8' }}></i>
                    <small style={{ color: '#94a3b8' }}>
                      {store.storeTitle}
                    </small>
                  </div>
                </Col>
              </Row>
            </div>
          </Card.Body>
        </Card>

        {/* Footer social */}
        <SocialFooter store={store} />

        {/* Footer dev */}
        <div className="mt-4">
          <div className="text-center py-3" style={{
            backgroundColor: 'var(--darker-bg)',
            borderRadius: '12px',
            border: '1px solid var(--border-color)'
          }}>
            <div className="mb-2">
              <small className="text-muted">
                © Publica-Web {currentYear} - Todos los derechos reservados
              </small>
            </div>
            <div className="d-flex align-items-center justify-content-center gap-2">
              <small className="text-muted">Sitio desarrollado por</small>
              <Image
                src="/images/footer/sigmaIcon.png"
                alt="Sigma Dev"
                width={20}
                height={20}
                style={{ objectFit: 'contain' }}
              />
              <a
                href="https://www.sigma-dev.com.ar"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: 'var(--primary-color)',
                  textDecoration: 'none',
                  fontWeight: '500',
                  fontSize: '0.875rem'
                }}
              >
                Sigma-Dev
              </a>
            </div>
          </div>
        </div>
      </Container>
    </Layout>
  )
}