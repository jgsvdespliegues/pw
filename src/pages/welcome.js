import { useRouter } from 'next/router';
import Head from 'next/head';
import Image from 'next/image';
import styles from '../styles/Welcome.module.css';

export default function Welcome() {
  const router = useRouter();
  const currentYear = new Date().getFullYear();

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
  ];

  const deviceScreenshots = [
    {
      title: 'Vista en Desktop',
      placeholder: '/images/demo-desktop.png',
      alt: 'Captura de tienda en computadora'
    },
    {
      title: 'Vista en Tablet',
      placeholder: '/images/demo-tablet.png',
      alt: 'Captura de tienda en tablet'
    },
    {
      title: 'Vista en Móvil',
      placeholder: '/images/demo-mobile.png',
      alt: 'Captura de tienda en móvil'
    }
  ];

  return (
    <>
      <Head>
        <title>Tu tienda digital en minutos | Catálogo Digital</title>
        <meta name="description" content="Crea tu catálogo digital gratis y compártelo por WhatsApp. Ideal para emprendedores y pequeños negocios." />
      </Head>

      <div className={styles.container}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.headerContent}>
            <h1 className={styles.logo}>
              Tu tienda digital en <span className={styles.highlight}>minutos</span>
            </h1>
            <button 
              className={styles.loginButton}
              onClick={() => router.push('/login')}
            >
              Iniciar sesión
            </button>
          </div>
        </header>

        {/* Hero Section */}
        <section className={styles.hero}>
          <h2 className={styles.heroTitle}>
            Crea tu catálogo digital gratis y compártelo por WhatsApp
          </h2>
          <p className={styles.heroSubtitle}>
            Ideal para emprendedores y pequeños negocios
          </p>

          <div className={styles.heroFeatures}>
            <div className={styles.heroFeatureItem}>
              <span className={styles.heroIcon}>📱</span>
              <span>Comparte por WhatsApp</span>
            </div>
            <div className={styles.heroFeatureItem}>
              <span className={styles.heroIcon}>🏪</span>
              <span>Fácil de crear</span>
            </div>
            <div className={styles.heroFeatureItem}>
              <span className={styles.heroIcon}>📱</span>
              <span>100% Mobile</span>
            </div>
          </div>
        </section>

        {/* Video Section */}
        <section className={styles.videoSection}>
          <div className={styles.videoContainer}>
            <div className={styles.videoWrapper}>
              {/* Placeholder para video - Reemplazar con video real */}
              <iframe
                width="100%"
                height="100%"
                src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                title="Cómo usar la aplicación"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
            <p className={styles.videoCaption}>
              Mira cómo crear tu tienda digital en menos de 3 minutos
            </p>
          </div>
        </section>

        {/* Device Screenshots Section */}
        <section className={styles.devicesSection}>
          <h2 className={styles.sectionTitle}>Funciona en todos los dispositivos</h2>
          <p className={styles.sectionSubtitle}>
            Tu tienda se verá perfecta sin importar desde dónde la visiten tus clientes
          </p>

          <div className={styles.devicesGrid}>
            {deviceScreenshots.map((device, index) => (
              <div key={index} className={styles.deviceCard}>
                <div className={styles.deviceImagePlaceholder}>
                  {/* Placeholder para imágenes - Reemplazar con capturas reales */}
                  <div className={styles.placeholderContent}>
                    <span className={styles.placeholderIcon}>
                      {index === 0 ? '💻' : index === 1 ? '📱' : '📲'}
                    </span>
                    <p>{device.title}</p>
                  </div>
                </div>
                <p className={styles.deviceTitle}>{device.title}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section className={styles.featuresSection}>
          <h2 className={styles.sectionTitle}>Ventajas y Beneficios</h2>
          <p className={styles.sectionSubtitle}>
            Todo lo que necesitas para vender online de forma profesional
          </p>

          <div className={styles.featuresGrid}>
            {features.map((feature, index) => (
              <div key={index} className={styles.featureCard}>
                <div className={styles.featureIcon}>{feature.icon}</div>
                <h3 className={styles.featureTitle}>{feature.title}</h3>
                <p className={styles.featureDescription}>{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className={styles.ctaSection}>
          <div className={styles.ctaContent}>
            <h2 className={styles.ctaTitle}>¿Listo para comenzar?</h2>
            <p className={styles.ctaSubtitle}>
              Crea tu tienda digital ahora y empieza a vender en minutos
            </p>
            <button 
              className={styles.ctaButton}
              onClick={() => router.push('/register')}
            >
              <span className={styles.ctaButtonIcon}>🏪</span>
              Comenzar a crear mi Tienda Digital
            </button>
            <p className={styles.ctaFootnote}>
              Sin tarjeta de crédito • Configuración en 3 minutos • Prueba gratis por 7 días
            </p>
          </div>
        </section>

        {/* Footer */}
        <footer className={styles.footer}>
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
        </footer>
      </div>
    </>
  );
}