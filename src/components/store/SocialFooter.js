import { Card } from 'react-bootstrap'

export default function SocialFooter({ store }) {
  const socialLinks = []

  // Construir array de enlaces sociales disponibles
  if (store?.instagramUrl) {
    socialLinks.push({
      url: store.instagramUrl.startsWith('http') ? store.instagramUrl : `https://instagram.com/${store.instagramUrl}`,
      icon: 'bi-instagram',
      className: 'social-instagram',
      label: 'Instagram'
    })
  }

  if (store?.facebookUrl) {
    socialLinks.push({
      url: store.facebookUrl.startsWith('http') ? store.facebookUrl : `https://facebook.com/${store.facebookUrl}`,
      icon: 'bi-facebook',
      className: 'social-facebook',
      label: 'Facebook'
    })
  }

  if (store?.whatsappNumber) {
    // Limpiar el número de WhatsApp y crear el enlace
    const cleanNumber = store.whatsappNumber.replace(/[^0-9]/g, '')
    socialLinks.push({
      url: `https://wa.me/${cleanNumber}?text=Hola! Vi tu tienda digital y me interesa conocer más sobre tus productos.`,
      icon: 'bi-whatsapp',
      className: 'social-whatsapp',
      label: 'WhatsApp'
    })
  }

  if (store?.websiteUrl) {
    socialLinks.push({
      url: store.websiteUrl.startsWith('http') ? store.websiteUrl : `https://${store.websiteUrl}`,
      icon: 'bi-globe',
      className: 'social-website',
      label: 'Sitio Web'
    })
  }

  // Si no hay enlaces sociales, no mostrar nada
  if (socialLinks.length === 0) {
    return null
  }

  return (
    <Card className="store-footer border-0 shadow-sm mt-4">
      <Card.Body className="text-center py-4">
        <h5 className="mb-3 text-light">Síguenos en nuestras redes</h5>
        
        <div className="d-flex justify-content-center flex-wrap gap-2">
          {socialLinks.map((social, index) => (
            <a
              key={index}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`social-button ${social.className}`}
              title={social.label}
            >
              <i className={social.icon}></i>
            </a>
          ))}
        </div>

        <p className="text-muted mt-3 mb-0 small">
          Contáctanos para más información sobre nuestros productos
        </p>
      </Card.Body>
    </Card>
  )
}