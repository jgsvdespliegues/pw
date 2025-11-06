import { Card, Button, Row, Col } from 'react-bootstrap'
import Image from 'next/image'
import Link from 'next/link'

export default function ProductCard({ 
  card, 
  storeName, 
  isPreview = true, 
  showEditButtons = false,
  onEdit,
  onDelete 
}) {
  // Función para truncar texto
  const truncateText = (text, maxLength = 100) => {
    if (!text) return ''
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  // Obtener la primera imagen disponible
  const getFirstImage = () => {
    return card.image1 || card.image2 || card.image3
  }

  const firstImage = getFirstImage()

  return (
    <div className="product-card-container">
      <Card className="card-custom h-100 shadow-sm">
        <Card.Body className="p-3 d-flex flex-column">
          {/* Título con altura fija */}
          <Card.Title className="h5 mb-3 fw-semibold" style={{ color: '#f1f5f9' }}>
            {card.title}
          </Card.Title>

          {/* Imagen o Placeholder - SIEMPRE visible con la misma altura */}
          <div className="mb-3">
            {firstImage ? (
              <div 
                className="product-card-image"
                style={{ 
                  position: 'relative', 
                  width: '100%', 
                  height: '200px',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  backgroundColor: '#1f2937',
                }}
              >
                <Image
                  src={firstImage}
                  alt={card.title}
                  fill
                  style={{ objectFit: 'cover' }}
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
            ) : (
              <div className="card-img-placeholder">
                <i className="bi bi-image"></i>
              </div>
            )}
          </div>

          {/* ✅ Descripción con efecto fade */}
          <div 
            className="mb-3" 
            style={{ 
              position: 'relative',
              maxHeight: '80px',
              overflow: 'hidden',
            }}
          >
            <Card.Text 
              style={{ 
                lineHeight: '1.5', 
                color: '#cbd5e1',
                marginBottom: 0
              }}
            >
              {card.description}
            </Card.Text>
            
            {/* ✅ NUEVO: Efecto fade con gradiente */}
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '40px',
                background: 'linear-gradient(to bottom, transparent, var(--card-bg) 90%)',
                pointerEvents: 'none'
              }}
            ></div>
          </div>

          {/* Botones de acción - siempre al final */}
          <div className="card-buttons-container mt-auto">
            {isPreview ? (
              <Link href={`/${storeName}/card/${card.id}`} passHref>
                <Button 
                  variant="primary" 
                  className="btn-primary-custom w-100"
                  size="sm"
                >
                  <i className="bi bi-eye me-1"></i>
                  Ver Detalle
                </Button>
              </Link>
            ) : (
              showEditButtons && (
                <Row className="g-2">
                  <Col xs={6}>
                    <Button
                      variant="secondary"
                      className="btn-secondary-custom w-100"
                      size="sm"
                      onClick={() => onEdit(card.id)}
                    >
                      <i className="bi bi-pencil me-1"></i>
                      Editar
                    </Button>
                  </Col>
                  <Col xs={6}>
                    <Button
                      variant="danger"
                      className="w-100"
                      size="sm"
                      onClick={() => onDelete(card.id)}
                      style={{
                        backgroundColor: 'var(--danger-color)',
                        borderColor: 'var(--danger-color)',
                      }}
                    >
                      <i className="bi bi-trash me-1"></i>
                      Eliminar
                    </Button>
                  </Col>
                </Row>
              )
            )}
          </div>
        </Card.Body>
      </Card>
    </div>
  )
}