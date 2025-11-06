import { useRouter } from 'next/router'
import { Container, Row, Col } from 'react-bootstrap'
import Image from 'next/image'
import Layout from '../components/layout/Layout'

export default function Home() {
  const router = useRouter()

  const features = [
    {
      icon: '🚀',
      title: 'Creación instantánea',
      description: 'Tu tienda lista en minutos sin conocimientos técnicos. Solo completa el formulario y empieza a vender.'
    },
    {
      icon: '📱',
      title: '100% Mobile First',
      description: 'Diseño optimizado para compartir por WhatsApp. Tus clientes compran desde cualquier dispositivo.'
    },
    {
      icon: '🎨',
      title: 'Personalización total',
      description: 'Edita colores, imágenes y contenido cuando quieras. Tu tienda se actualiza al instante.'
    },
    {
      icon: '💰',
      title: 'Sin comisiones por venta',
      description: 'Tú gestionas tus ventas directamente con tus clientes. Nosotros solo te damos la plataforma.'
    },
    {
      icon: '🔗',
      title: 'Integración con redes sociales',
      description: 'Conecta Facebook, Instagram y WhatsApp en un solo lugar. Centraliza tu presencia digital.'
    }
  ]

  return (
    <Layout title="Publica Web - Crea tu tienda digital gratis">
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
        {/* Hero Section - MANTENER SIN MODIFICAR */}
        <div className="text-center mb-5">
          <Row className="justify-content-center">
            <Col lg={8}>
              <h1 className="display-4 text-light fw-bold mb-3">
                Tu tienda digital en <span style={{ color: 'var(--primary-color)' }}>minutos</span>
              </h1>
              <p className="lead text-muted mb-4">
                Crea tu catálogo digital gratis y compártelo por WhatsApp.
                <br />
                Ideal para emprendedores y pequeños negocios.
              </p>
              <div className="d-flex justify-content-center gap-4 mb-4">
                <div className="text-center">
                  <i className="bi bi-whatsapp" style={{ fontSize: '2rem', color: '#25D366' }}></i>
                  <p className="small text-muted mt-1">Comparte por WhatsApp</p>
                </div>
                <div className="text-center">
                  <i className="bi bi-shop" style={{ fontSize: '2rem', color: 'var(--primary-color)' }}></i>
                  <p className="small text-muted mt-1">Fácil de crear</p>
                </div>
                <div className="text-center">
                  <i className="bi bi-phone" style={{ fontSize: '2rem', color: 'var(--accent-color)' }}></i>
                  <p className="small text-muted mt-1">100% Mobile</p>
                </div>
              </div>
            </Col>
          </Row>
        </div>

        {/* Ventajas y Beneficios Section */}
        <section className="mb-5">
          <div className="text-center mb-5">
            <h2 className="display-6 text-light fw-bold mb-3">Ventajas y Beneficios</h2>
            <p className="text-muted">
              Todo lo que necesitas para vender online de forma profesional
            </p>
          </div>

          <Row className="g-4 mb-5">
            {features.map((feature, index) => (
              <Col key={index} md={6} lg={4}>
                <div 
                  className="card-custom h-100 p-4 text-center"
                  style={{
                    backgroundColor: 'var(--dark-bg)',
                    borderRadius: '12px',
                    border: '1px solid var(--border-color)',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-5px)'
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(139, 92, 246, 0.3)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                    {feature.icon}
                  </div>
                  <h3 className="text-light mb-3" style={{ fontSize: '1.25rem' }}>
                    {feature.title}
                  </h3>
                  <p className="text-muted" style={{ fontSize: '0.95rem' }}>
                    {feature.description}
                  </p>
                </div>
              </Col>
            ))}
          </Row>
        </section>

        {/* Video Section */}
        <section className="mb-5">
          <Row className="justify-content-center">
            <Col lg={8}>
              <div 
                className="card-custom p-4"
                style={{
                  backgroundColor: 'var(--dark-bg)',
                  borderRadius: '12px',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div 
                  style={{
                    position: 'relative',
                    paddingBottom: '56.25%',
                    height: 0,
                    overflow: 'hidden',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)'
                  }}
                >
                  <iframe
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      border: 0
                    }}
                    src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                    title="Cómo usar la aplicación"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
                <p className="text-center text-muted mt-3 mb-0">
                  Mira cómo crear tu tienda digital en menos de 3 minutos
                </p>
              </div>
            </Col>
          </Row>
        </section>

        {/* CTA Section - Comenzar a crear mi Tienda Digital */}
        <section className="text-center py-5">
          <Row className="justify-content-center">
            <Col lg={8}>
              <div 
                className="card-custom p-5"
                style={{
                  backgroundColor: 'var(--primary-color)',
                  borderRadius: '16px',
                  border: 'none',
                  boxShadow: '0 8px 32px rgba(139, 92, 246, 0.4)'
                }}
              >
                <h2 className="display-6 text-white fw-bold mb-3">
                  ¿Listo para comenzar?
                </h2>
                <p className="text-white mb-4" style={{ fontSize: '1.1rem', opacity: 0.9 }}>
                  Crea tu tienda digital ahora y empieza a vender en minutos
                </p>
                <button
                  onClick={() => router.push('/register')}
                  className="btn btn-light btn-lg px-5 py-3"
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: 'bold',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.05)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)'
                  }}
                >
                  <i className="bi bi-shop me-2"></i>
                  Comenzar a crear mi Tienda Digital
                </button>
                <p className="text-white mt-4 mb-0" style={{ fontSize: '0.9rem', opacity: 0.8 }}>
                  Sin tarjeta de crédito • Configuración en 3 minutos • Prueba gratis por 7 días
                </p>
              </div>
            </Col>
          </Row>
        </section>

        {/* Portal Section */}
        <section className="text-center mt-5 pt-4">
          <div className="mb-4">
            <h3 className="text-light fw-semibold mb-3">
              Accedé al Portal de Todas las Tiendas Existentes
            </h3>
            <button
              onClick={() => router.push('/portal')}
              className="btn-animated-directorio"
              style={{
                backgroundColor: 'var(--accent-color)',
                border: 'none',
                color: 'white',
                padding: '0.875rem 2.5rem',
                fontSize: '1.1rem',
                fontWeight: '600',
                borderRadius: '12px',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 15px rgba(6, 182, 212, 0.4)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)'
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(6, 182, 212, 0.6)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(6, 182, 212, 0.4)'
              }}
            >
              <i className="bi bi-globe2 me-2"></i>
              Ingresar al Portal
              <i className="bi bi-arrow-right ms-2"></i>
            </button>
          </div>
        </section>

        {/* Login Link */}
        <div className="text-center mt-4">
          <p className="text-muted">
            ¿Ya tienes una tienda creada?{' '}
            <span
              onClick={() => router.push('/login')}
              style={{
                color: 'var(--primary-color)',
                cursor: 'pointer',
                textDecoration: 'underline'
              }}
            >
              Iniciar sesión
            </span>
          </p>
        </div>
      </Container>
    </Layout>
  )
}