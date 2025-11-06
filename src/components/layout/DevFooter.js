import { Card } from 'react-bootstrap'
import Image from 'next/image'

export default function DevFooter() {
  const currentYear = new Date().getFullYear()

  return (
    <Card className="card-custom mt-4 mb-2">
      <Card.Body className="text-center py-3">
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
      </Card.Body>
    </Card>
  )
}