import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { Container, Row, Col, Button } from 'react-bootstrap'
import Image from 'next/image'
import Layout from '../../components/layout/Layout'
import StoreHeader from '../../components/store/StoreHeader'
import ProductCard from '../../components/store/ProductCard'
import SocialFooter from '../../components/store/SocialFooter'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Alert from '../../components/common/Alert'

export default function StorePage() {
  const router = useRouter()
  const { storeName } = router.query
  const [store, setStore] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const currentYear = new Date().getFullYear()

  useEffect(() => {
    if (storeName) {
      fetchStoreData()
    }
  }, [storeName])

  const fetchStoreData = async () => {
    try {
      const response = await fetch(`/api/store/${storeName}`)
      const data = await response.json()

      if (response.ok) {
        setStore(data)
      } else {
        setError(data.error || 'Tienda no encontrada')
      }
    } catch (error) {
      console.error('Fetch store error:', error)
      setError('Error cargando la tienda')
    } finally {
      setLoading(false)
    }
  }

  const handleLoginClick = () => {
    router.push(`/${storeName}/admin`)
  }

  if (loading) {
    return (
      <Layout title="Cargando tienda...">
        <Container className="py-5">
          <LoadingSpinner size="lg" text="Cargando tienda..." />
        </Container>
      </Layout>
    )
  }

  if (error) {
    return (
      <Layout title="Tienda no encontrada">
        <Container className="py-5">
          <Row className="justify-content-center">
            <Col lg={6}>
              <div className="text-center">
                <i 
                  className="bi bi-exclamation-triangle text-warning mb-3" 
                  style={{ fontSize: '4rem' }}
                ></i>
                <h2 className="text-light mb-3">Tienda no encontrada</h2>
                <Alert type="error" message={error} />
                <Button 
                  className="btn-primary-custom mt-3"
                  onClick={() => router.push('/')}
                >
                  <i className="bi bi-house me-2"></i>
                  Volver al inicio
                </Button>
              </div>
            </Col>
          </Row>
        </Container>
      </Layout>
    )
  }

  return (
    <Layout 
      title={`${store.storeTitle} - Tienda Digital`}
      showDevFooter={false}
    >
      <Container className="py-3">
        {/* Header de la tienda */}
        <StoreHeader 
          store={store} 
          showLoginButton={false}
          onLoginClick={handleLoginClick}
        />

        {/* Sección de productos */}
        {store.cards && store.cards.length > 0 ? (
          <>
            <div className="text-center mb-4">
              <h3 className="text-light fw-semibold">
                <i className="bi bi-grid-3x3-gap me-2"></i>
                Productos / Cards
              </h3>
            </div>

            {/* Grid con clase g-3 para que funcione el CSS */}
            <Row className="g-3">
              {store.cards.map((card) => (
                <Col key={card.id} xs={12} sm={6} lg={4}>
                  <ProductCard 
                    card={card} 
                    storeName={storeName}
                    isPreview={true}
                  />
                </Col>
              ))}
            </Row>
          </>
        ) : (
          <div className="text-center py-5">
            <i 
              className="bi bi-box text-muted mb-3" 
              style={{ fontSize: '3rem' }}
            ></i>
            <h4 className="text-muted">Esta tienda aún no tiene productos</h4>
            <p className="text-muted">
              El dueño está configurando su tienda. ¡Vuelve pronto!
            </p>
          </div>
        )}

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