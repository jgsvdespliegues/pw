import { Card, Row, Col } from 'react-bootstrap'
import Image from 'next/image'

export default function StoreHeader({ store, showLoginButton = false, onLoginClick }) {
  return (
    <Card className="store-header border-0 shadow-sm">
      <Card.Body className="text-center p-4 position-relative">
        {/* Botón LOGIN - Solo en mobile y tablets */}
        {showLoginButton && (
          <button
            onClick={onLoginClick}
            className="btn btn-light btn-sm d-flex align-items-center position-absolute d-md-none"
            style={{ 
              borderRadius: '20px',
              padding: '8px 16px',
              fontSize: '0.875rem',
              top: '1rem',
              right: '1rem',
            }}
          >
            <i className="bi bi-person-circle me-1"></i>
            LOGIN
          </button>
        )}

        {/* Layout Mobile y Tablet (hasta md) */}
        <div className="d-md-none">
          <Row className="align-items-center">
            <Col>
              {store?.headerImage ? (
                <div className="mb-3">
                  <div style={{ 
                    width: '200px', 
                    height: '120px', 
                    borderRadius: '12px',
                    overflow: 'hidden',
                    border: '2px solid rgba(255, 255, 255, 0.2)',
                    margin: '0 auto',
                    backgroundColor: '#f8f9fa',
                  }}>
                    <Image
                      src={store.headerImage}
                      alt={store.storeTitle || 'Logo de la tienda'}
                      width={200}
                      height={120}
                      className="object-fit-cover"
                      style={{ width: '100%', height: '100%' }}
                    />
                  </div>
                </div>
              ) : (
                <div className="mb-3">
                  <div 
                    className="d-inline-flex align-items-center justify-content-center"
                    style={{
                      width: '200px',
                      height: '120px',
                      backgroundColor: 'rgba(255, 255, 255, 0.2)',
                      border: '2px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: '12px',
                      fontSize: '2.5rem',
                    }}
                  >
                    <i className="bi bi-shop text-white"></i>
                  </div>
                </div>
              )}
              
              <h1 className="h2 mb-2 text-white fw-bold">
                {store?.storeTitle || 'Mi Tienda'}
              </h1>
              
              {store?.storeDescription && (
                <p className="mb-0 text-white-50 fs-6">
                  {store.storeDescription}
                </p>
              )}
            </Col>
          </Row>
        </div>

        {/* Layout Desktop (md y superiores) */}
        <div className="d-none d-md-flex flex-column align-items-center">
          {/* Botón LOGIN - Solo en desktop */}
          {showLoginButton && (
            <button
              onClick={onLoginClick}
              className="btn btn-light btn-sm d-flex align-items-center position-absolute"
              style={{ 
                borderRadius: '20px',
                padding: '8px 16px',
                fontSize: '0.875rem',
                top: '1rem',
                right: '1rem',
              }}
            >
              <i className="bi bi-person-circle me-1"></i>
              LOGIN
            </button>
          )}

          {/* Logo más grande para desktop */}
          {store?.headerImage ? (
            <div className="mb-4">
              <div style={{ 
                width: '400px', 
                height: '250px', 
                borderRadius: '16px',
                overflow: 'hidden',
                border: '2px solid rgba(255, 255, 255, 0.2)',
                margin: '0 auto',
                backgroundColor: '#f8f9fa',
              }}>
                <Image
                  src={store.headerImage}
                  alt={store.storeTitle || 'Logo de la tienda'}
                  width={400}
                  height={250}
                  className="object-fit-cover"
                  style={{ width: '100%', height: '100%' }}
                />
              </div>
            </div>
          ) : (
            <div className="mb-4">
              <div 
                className="d-inline-flex align-items-center justify-content-center"
                style={{
                  width: '400px',
                  height: '250px',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  border: '2px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '16px',
                  fontSize: '4rem',
                }}
              >
                <i className="bi bi-shop text-white"></i>
              </div>
            </div>
          )}
          
          {/* Título más grande para desktop */}
          <h1 className="h1 mb-3 text-white fw-bold" style={{ fontSize: '2.5rem' }}>
            {store?.storeTitle || 'Mi Tienda'}
          </h1>
          
          {/* Descripción para desktop */}
          {store?.storeDescription && (
            <p className="mb-0 text-white-50 fs-5" style={{ maxWidth: '600px' }}>
              {store.storeDescription}
            </p>
          )}
        </div>
      </Card.Body>
    </Card>
  )
}