import Head from 'next/head'
import { Container } from 'react-bootstrap'
import DevFooter from './DevFooter'

export default function Layout({ children, title = 'Publica Web', showDevFooter = true }) {
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content="Crea tu tienda digital en minutos y compártela en WhatsApp" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link 
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" 
          rel="stylesheet" 
        />
        <link 
          rel="stylesheet" 
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css"
        />
      </Head>
      
      <main className="main-container">
        <Container fluid className="px-2 px-md-3">
          {children}
        </Container>
        
        {showDevFooter && <DevFooter />}
      </main>
    </>
  )
}