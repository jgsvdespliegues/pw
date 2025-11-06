import { useState } from 'react'
import { Button, Modal } from 'react-bootstrap'

export default function AddStoreButton({ currentStoreCount = 1, maxStores = 1 }) {
  const [showModal, setShowModal] = useState(false)

  const isDisabled = currentStoreCount >= maxStores

  return (
    <>
      <Button
        variant="outline-success"
        size="sm"
        onClick={() => setShowModal(true)}
        className="d-flex align-items-center gap-2"
        style={{
          opacity: isDisabled ? 0.6 : 1,
          cursor: 'pointer',
          borderRadius: '8px',
          fontWeight: '500',
          padding: '0.5rem 1rem',
          pointerEvents: 'auto'
        }}
      >
        <i className="bi bi-plus-circle"></i>
        Crear Nueva Tienda
      </Button>

      {/* Modal "Proximamente" */}
      <Modal
        show={showModal}
        onHide={() => setShowModal(false)}
        centered
        backdrop="static"
      >
        <Modal.Header
          closeButton
          style={{
            backgroundColor: 'var(--dark-bg)',
            borderBottom: '1px solid var(--border-color)'
          }}
        >
          <Modal.Title className="text-light">
            <i className="bi bi-hourglass-split me-2" style={{ color: 'var(--primary-color)' }}></i>
            Función Próximamente
          </Modal.Title>
        </Modal.Header>

        <Modal.Body
          className="text-center py-5"
          style={{ backgroundColor: 'var(--darker-bg)' }}
        >
          <div className="mb-4">
            <i
              className="bi bi-shop-window"
              style={{
                fontSize: '4rem',
                color: 'var(--primary-color)',
                opacity: 0.8
              }}
            ></i>
          </div>

          <h5 className="text-light mb-3">
            ¡Pronto podrás crear tiendas adicionales!
          </h5>

          <p className="text-muted mb-4" style={{ fontSize: '0.95rem' }}>
            Estamos trabajando en esta funcionalidad para que puedas gestionar múltiples tiendas desde una sola cuenta.
          </p>

          <div
            className="p-3 mb-4"
            style={{
              backgroundColor: 'var(--dark-bg)',
              borderRadius: '8px',
              border: '1px solid var(--border-color)'
            }}
          >
            <p className="text-light mb-2" style={{ fontSize: '0.9rem' }}>
              <i className="bi bi-info-circle me-2" style={{ color: 'var(--accent-color)' }}></i>
              <strong>¿Necesitas una tienda adicional ahora?</strong>
            </p>
            <p className="text-muted mb-0" style={{ fontSize: '0.85rem' }}>
              Por favor contáctanos y te ayudaremos con tu solicitud.
            </p>
          </div>

          <div className="d-flex gap-2 justify-content-center">
            <Button
              variant="outline-secondary"
              onClick={() => setShowModal(false)}
              style={{
                borderRadius: '8px',
                padding: '0.5rem 1.5rem'
              }}
            >
              Cerrar
            </Button>
            <Button
              variant="primary"
              href="mailto:soporte@publica-web.com.ar?subject=Solicitud de Tienda Adicional"
              style={{
                backgroundColor: 'var(--primary-color)',
                borderColor: 'var(--primary-color)',
                borderRadius: '8px',
                padding: '0.5rem 1.5rem'
              }}
            >
              <i className="bi bi-envelope me-2"></i>
              Contactar Soporte
            </Button>
          </div>
        </Modal.Body>
      </Modal>
    </>
  )
}
