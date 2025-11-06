import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { Container, Row, Col, Form, InputGroup, Pagination } from 'react-bootstrap'
import Image from 'next/image'
import Layout from '../components/layout/Layout'
import LoadingSpinner from '../components/common/LoadingSpinner'
import Alert from '../components/common/Alert'

// Categorías disponibles
const CATEGORIES = {
  'all': 'Todas las categorías',
  'ropa': 'Ropa y Moda',
  'tecnologia': 'Tecnología',
  'alimentos': 'Alimentos y Bebidas',
  'hogar': 'Hogar y Decoración',
  'belleza': 'Belleza y Cuidado Personal',
  'deportes': 'Deportes y Fitness',
  'mascotas': 'Mascotas',
  'juguetes': 'Juguetes y Niños',
  'libros': 'Libros y Educación',
  'arte': 'Arte y Manualidades',
  'servicios': 'Servicios',
  'general': 'General'
}

export default function PortalTiendas() {
  const router = useRouter()
  const [stores, setStores] = useState([])
  const [allStores, setAllStores] = useState([])
  const [filteredStores, setFilteredStores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterPlan, setFilterPlan] = useState('all')
  const [filterCategory, setFilterCategory] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [pagination, setPagination] = useState(null)

  useEffect(() => {
    fetchStores()
  }, [currentPage, filterCategory])

  useEffect(() => {
    filterStores()
  }, [searchTerm, filterPlan, stores])

  const fetchStores = async () => {
    setLoading(true)
    setError('') // Limpiar errores previos
    try {
      const response = await fetch(`/api/stores/active?page=${currentPage}&category=${filterCategory}`)
      const data = await response.json()

      if (response.ok) {
        setStores(data.stores)
        setAllStores(data.stores)
        setFilteredStores(data.stores)
        setPagination(data.pagination)
      } else {
        setError(data.error || 'Error al cargar las tiendas')
      }
    } catch (error) {
      console.error('Error fetching stores:', error)
      setError('Error al cargar el portal de tiendas')
    } finally {
      setLoading(false)
    }
  }

  const filterStores = () => {
    let filtered = [...stores]

    // Filtrar por búsqueda (client-side)
    if (searchTerm) {
      filtered = filtered.filter(store =>
        store.storeTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        store.storeDescription.toLowerCase().includes(searchTerm.toLowerCase()) ||
        store.storeName.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filtrar por plan (client-side)
    if (filterPlan !== 'all') {
      filtered = filtered.filter(store => store.planType === filterPlan)
    }

    setFilteredStores(filtered)
  }

  const handlePageChange = (page) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCategoryChange = (category) => {
    setFilterCategory(category)
    setCurrentPage(1) // Reset a página 1 cuando cambia la categoría
  }

  const handleStoreClick = (storeName) => {
    router.push(`/${storeName}`)
  }

  if (loading) {
    return (
      <Layout title="Portal de Tiendas - Publica Web">
        <Container className="py-5">
          <LoadingSpinner size="lg" text="Cargando tiendas..." />
        </Container>
      </Layout>
    )
  }

  return (
    <Layout title="Portal de Tiendas - Publica Web">
      {/* Banner Principal */}
      <div className="banner-container">
        <div className="banner-wrapper">
          <Image
            src="/images/banner/banner.svg"
            alt="Banner Publica Web"
            fill
            style={{ objectFit: 'contain' }}
            priority
          />
        </div>
      </div>

      <Container className="py-5">
        {/* Header */}
        <div className="text-center mb-5">
          <h1 className="display-5 text-light fw-bold mb-3">
            <i className="bi bi-globe2 me-3"></i>
            Portal de Todas las Tiendas
          </h1>
          <p className="lead text-muted">
            Descubre y explora todas las tiendas digitales disponibles
          </p>
          {pagination && (
            <p className="text-muted">
              <strong className="text-light">{pagination.totalStores}</strong> tiendas disponibles
              {pagination.totalPages > 1 && (
                <> • Página <strong className="text-light">{pagination.currentPage}</strong> de <strong className="text-light">{pagination.totalPages}</strong></>
              )}
            </p>
          )}
        </div>

        {error && (
          <Alert type="error" message={error} />
        )}

        {/* Filtros y búsqueda */}
        <Row className="mb-4">
          <Col md={6} className="mb-3">
            <InputGroup>
              <InputGroup.Text style={{
                backgroundColor: 'var(--dark-bg)',
                borderColor: 'var(--border-color)',
                color: 'var(--gray-text)'
              }}>
                <i className="bi bi-search"></i>
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Buscar tiendas por nombre o descripción..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-control-custom"
              />
            </InputGroup>
          </Col>
          <Col md={3} className="mb-3">
            <Form.Select
              value={filterCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="form-control-custom"
            >
              {Object.entries(CATEGORIES).map(([key, value]) => (
                <option key={key} value={key}>{value}</option>
              ))}
            </Form.Select>
          </Col>
          <Col md={3} className="mb-3">
            <Form.Select
              value={filterPlan}
              onChange={(e) => setFilterPlan(e.target.value)}
              className="form-control-custom"
            >
              <option value="all">Todos los planes</option>
              <option value="full">Plan FULL</option>
              <option value="free">Plan FREE</option>
            </Form.Select>
          </Col>
        </Row>

        {/* Resultados */}
        {filteredStores.length === 0 ? (
          <div className="text-center py-5">
            <i className="bi bi-search text-muted" style={{ fontSize: '3rem' }}></i>
            <h4 className="text-muted mt-3">No se encontraron tiendas</h4>
            <p className="text-muted">
              {searchTerm || filterPlan !== 'all'
                ? 'Intenta ajustar los filtros de búsqueda'
                : 'Aún no hay tiendas disponibles en el portal'
              }
            </p>
          </div>
        ) : (
          <Row className="g-4">
            {filteredStores.map((store) => (
              <Col key={store.storeName} xs={12} sm={6} lg={4}>
                <div
                  className="store-directory-card"
                  onClick={() => handleStoreClick(store.storeName)}
                  style={{
                    cursor: 'pointer',
                    backgroundColor: 'var(--dark-bg)',
                    borderRadius: '12px',
                    border: '1px solid var(--border-color)',
                    overflow: 'hidden',
                    transition: 'all 0.3s ease',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-5px)'
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(139, 92, 246, 0.3)'
                    e.currentTarget.style.borderColor = 'var(--primary-color)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                    e.currentTarget.style.borderColor = 'var(--border-color)'
                  }}
                >
                  {/* Imagen */}
                  <div style={{
                    position: 'relative',
                    width: '100%',
                    height: '200px',
                    backgroundColor: 'var(--darker-bg)',
                    overflow: 'hidden'
                  }}>
                    {store.headerImage || store.previewImage ? (
                      <Image
                        src={store.headerImage || store.previewImage}
                        alt={store.storeTitle}
                        fill
                        style={{ objectFit: 'cover' }}
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    ) : (
                      <div style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <i className="bi bi-shop" style={{
                          fontSize: '3rem',
                          color: 'var(--gray-text)'
                        }}></i>
                      </div>
                    )}

                    {/* Badge del plan */}
                    {store.planType === 'full' && (
                      <div style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        backgroundColor: 'var(--primary-color)',
                        color: 'white',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
                      }}>
                        <i className="bi bi-star-fill me-1"></i>
                        FULL
                      </div>
                    )}
                  </div>

                  {/* Contenido */}
                  <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <h5 className="text-light fw-bold mb-2" style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical'
                    }}>
                      {store.storeTitle}
                    </h5>

                    <p className="text-muted mb-3" style={{
                      fontSize: '0.9rem',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      flex: 1
                    }}>
                      {store.storeDescription}
                    </p>

                    {/* Info adicional */}
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <small className="text-muted">
                        <i className="bi bi-box me-1"></i>
                        {store.productsCount} producto{store.productsCount !== 1 ? 's' : ''}
                      </small>
                      <small className="text-muted">
                        @{store.storeName}
                      </small>
                    </div>

                    {/* Redes sociales */}
                    {(store.socialMedia.instagram || store.socialMedia.facebook || store.socialMedia.whatsapp || store.socialMedia.website) && (
                      <div className="d-flex gap-2 mb-3">
                        {store.socialMedia.instagram && (
                          <i className="bi bi-instagram" style={{ color: 'var(--gray-text)', fontSize: '1.1rem' }}></i>
                        )}
                        {store.socialMedia.facebook && (
                          <i className="bi bi-facebook" style={{ color: 'var(--gray-text)', fontSize: '1.1rem' }}></i>
                        )}
                        {store.socialMedia.whatsapp && (
                          <i className="bi bi-whatsapp" style={{ color: '#25D366', fontSize: '1.1rem' }}></i>
                        )}
                        {store.socialMedia.website && (
                          <i className="bi bi-globe" style={{ color: '#06b6d4', fontSize: '1.1rem' }}></i>
                        )}
                      </div>
                    )}

                    {/* Botón */}
                    <button
                      className="btn w-100"
                      style={{
                        backgroundColor: 'var(--primary-color)',
                        borderColor: 'var(--primary-color)',
                        color: 'white',
                        fontWeight: '500',
                        padding: '0.5rem',
                        borderRadius: '8px',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--secondary-color)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--primary-color)'
                      }}
                    >
                      <i className="bi bi-eye me-2"></i>
                      Ver Tienda
                    </button>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        )}

        {/* Paginación */}
        {pagination && pagination.totalPages > 1 && filteredStores.length > 0 && (
          <div className="d-flex justify-content-center mt-5">
            <Pagination>
              <Pagination.First
                onClick={() => handlePageChange(1)}
                disabled={!pagination.hasPreviousPage}
              />
              <Pagination.Prev
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={!pagination.hasPreviousPage}
              />

              {/* Páginas */}
              {[...Array(pagination.totalPages)].map((_, index) => {
                const page = index + 1
                // Mostrar solo páginas cercanas a la actual
                if (
                  page === 1 ||
                  page === pagination.totalPages ||
                  (page >= currentPage - 2 && page <= currentPage + 2)
                ) {
                  return (
                    <Pagination.Item
                      key={page}
                      active={page === currentPage}
                      onClick={() => handlePageChange(page)}
                    >
                      {page}
                    </Pagination.Item>
                  )
                } else if (page === currentPage - 3 || page === currentPage + 3) {
                  return <Pagination.Ellipsis key={page} disabled />
                }
                return null
              })}

              <Pagination.Next
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={!pagination.hasNextPage}
              />
              <Pagination.Last
                onClick={() => handlePageChange(pagination.totalPages)}
                disabled={!pagination.hasNextPage}
              />
            </Pagination>
          </div>
        )}

        {/* CTA para crear tienda */}
        {!loading && (
          <div className="text-center mt-5 pt-5">
            <div className="card-custom p-5" style={{
              backgroundColor: 'var(--primary-color)',
              borderRadius: '16px',
              border: 'none'
            }}>
              <h3 className="text-white fw-bold mb-3">
                ¿Quieres tener tu propia tienda?
              </h3>
              <p className="text-white mb-4" style={{ opacity: 0.9 }}>
                Crea tu tienda digital gratis y aparece en este portal
              </p>
              <button
                onClick={() => router.push('/register')}
                className="btn btn-light btn-lg px-5"
                style={{
                  fontWeight: 'bold',
                  borderRadius: '12px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)'
                }}
              >
                <i className="bi bi-shop me-2"></i>
                Crear mi Tienda Gratis
              </button>
            </div>
          </div>
        )}
      </Container>
    </Layout>
  )
}
