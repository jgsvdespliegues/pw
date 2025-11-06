import prisma from '../../../lib/prisma'
import jwt from 'jsonwebtoken'
import nodemailer from 'nodemailer'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    // ✅ Verificar autenticación
    const token = req.headers.authorization?.replace('Bearer ', '')

    if (!token) {
      return res.status(401).json({ error: 'No autorizado' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    })

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }

    // ✅ Extraer datos del body
    const {
      condicionIva,
      razonSocial,
      domicilio,
      message
    } = req.body

    console.log('📧 Solicitud de upgrade recibida:', user.email, user.storeName)

    // ✅ VALIDACIÓN CRÍTICA: Verificar variables de entorno
    console.log('🔍 Verificando variables de entorno...')
    console.log('EMAIL_USER:', process.env.EMAIL_USER ? '✅ Definido' : '❌ NO DEFINIDO')
    console.log('EMAIL_FROM:', process.env.EMAIL_FROM ? '✅ Definido' : '⚠️ No definido')
    console.log('User email:', user.email)

    if (!process.env.EMAIL_USER) {
      console.error('❌ EMAIL_USER no está definido en .env.local')
      return res.status(500).json({ 
        error: 'Configuración de email incorrecta',
        details: 'EMAIL_USER no está definido'
      })
    }

    // ✅ Configurar transporter (UNA SOLA VEZ)
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT),
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    })

    // ✅ Configuración de emails
    const adminEmail = process.env.ADMIN_EMAIL || 'soporte@publica-web.com.ar'
    const userEmail = user.email
    const fromAddress = process.env.EMAIL_FROM || `"Publica Web" <${process.env.EMAIL_USER}>`
    const replyToAddress = 'soporte@publica-web.com.ar'

    console.log('📬 Configuración de emails:')
    console.log('  - Admin (destinatario):', adminEmail)
    console.log('  - Usuario (destinatario):', userEmail)
    console.log('  - From:', fromAddress)

    // ✅ Email al administrador - HTML
    const adminEmailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 20px; text-align: center; border-radius: 8px; }
          .content { background: #f9fafb; padding: 20px; border-radius: 8px; margin-top: 20px; }
          .info-row { margin-bottom: 12px; padding: 8px; background: white; border-radius: 4px; }
          .info-label { font-weight: bold; color: #6366f1; display: inline-block; min-width: 150px; }
          .section-title { background: #6366f1; color: white; padding: 10px; border-radius: 4px; margin-top: 20px; margin-bottom: 10px; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🌟 Nueva Solicitud de Upgrade a Plan Full</h1>
          </div>
          <div class="content">
            <h2 class="section-title">📋 Información del Usuario</h2>
            <div class="info-row">
              <span class="info-label">Tienda:</span>
              <span>${user.storeTitle}</span>
            </div>
            <div class="info-row">
              <span class="info-label">URL:</span>
              <span><a href="${process.env.NEXT_PUBLIC_APP_URL}/${user.storeName}">${process.env.NEXT_PUBLIC_APP_URL}/${user.storeName}</a></span>
            </div>
            <div class="info-row">
              <span class="info-label">Email:</span>
              <span><a href="mailto:${user.email}">${user.email}</a></span>
            </div>
            <div class="info-row">
              <span class="info-label">Nombre completo:</span>
              <span>${user.nombre} ${user.apellido}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Teléfono:</span>
              <span><a href="tel:${user.telefono}">${user.telefono}</a></span>
            </div>
            <div class="info-row">
              <span class="info-label">DNI/CUIT:</span>
              <span>${user.dniCuit}</span>
            </div>
            
            <h2 class="section-title">💼 Datos de Facturación (Actualizados)</h2>
            <div class="info-row">
              <span class="info-label">Condición IVA:</span>
              <span>${condicionIva}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Razón Social:</span>
              <span>${razonSocial}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Domicilio:</span>
              <span>${domicilio}</span>
            </div>
            
            ${message ? `
              <h2 class="section-title">💬 Mensaje del Usuario</h2>
              <p style="background: white; padding: 15px; border-radius: 8px; border-left: 4px solid #6366f1;">${message}</p>
            ` : ''}

            <div style="margin-top: 30px; padding: 15px; background: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px;">
              <p style="margin: 0; font-weight: bold; color: #92400e;">⚠️ Próximos Pasos:</p>
              <ol style="margin: 10px 0 0 0; color: #92400e;">
                <li>Contactar al usuario para coordinar el pago</li>
                <li>Una vez confirmado el pago, hacer click en el icono ⭐ con exclamación en el dashboard</li>
                <li>El sistema activará automáticamente el plan Full por 30 días</li>
              </ol>
            </div>
          </div>
          <div class="footer">
            <p>Esta es una solicitud automática desde Publica Web</p>
            <p>Fecha: ${new Date().toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' })}</p>
          </div>
        </div>
      </body>
      </html>
    `

    // ✅ ENVIAR EMAIL AL ADMINISTRADOR
    console.log('📤 Intentando enviar email al administrador...')
    
    await transporter.sendMail({
      from: fromAddress,
      replyTo: replyToAddress,
      to: adminEmail,
      subject: `🌟 Nueva Solicitud Upgrade - ${user.storeTitle}`,
      html: adminEmailHtml
    })

    console.log('✅ Email enviado al administrador:', adminEmail)

     // ✅ Email de confirmación al usuario - HTML
    const userEmailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 20px; text-align: center; border-radius: 8px; }
          .content { background: #f9fafb; padding: 20px; border-radius: 8px; margin-top: 20px; }
          .highlight { background: #dbeafe; padding: 15px; border-radius: 8px; border-left: 4px solid #3b82f6; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Solicitud Recibida</h1>
          </div>
          <div class="content">
            <p>Hola <strong>${user.nombre}</strong>,</p>
            
            <p>¡Gracias por tu interés en actualizar <strong>${user.storeTitle}</strong> al plan Full!</p>
            
            <div class="highlight">
              <p style="margin: 0; font-weight: bold;">📋 Hemos recibido tu solicitud con los siguientes datos:</p>
              <ul style="margin-top: 10px;">
                <li>Plan: <strong>Full (30 días)</strong></li>
                <li>Precio: <strong>$15.000</strong></li>
                <li>Beneficios: Hasta 10 cards, personalización completa, soporte prioritario</li>
              </ul>
            </div>
            
            <p>Nuestro equipo revisará tu solicitud y se pondrá en contacto contigo <strong>a la brevedad</strong> para:</p>
            <ol>
              <li>Coordinar el método de pago</li>
              <li>Activar tu plan Full una vez confirmado el pago</li>
              <li>Brindarte soporte en el proceso</li>
            </ol>
            
            <p style="margin-top: 30px;">Si tienes alguna consulta, no dudes en responder este email.</p>
            
            <p style="margin-top: 30px;">Saludos,<br><strong>Equipo de Publica Web</strong></p>
          </div>
          <div class="footer">
            <p>Este es un email automático. Puedes responder para contactarnos.</p>
          </div>
        </div>
      </body>
      </html>
    `

    // ✅ ENVIAR EMAIL AL USUARIO
    console.log('📤 Intentando enviar email al usuario...')
    
    await transporter.sendMail({
      from: fromAddress,
      replyTo: replyToAddress,
      to: userEmail,
      subject: '✅ Solicitud de Upgrade Recibida - Publica Web',
      html: userEmailHtml
    })

    console.log('✅ Email enviado al usuario:', userEmail)

    // ✅ ACTUALIZAR BASE DE DATOS: Marcar solicitud como pendiente
    await prisma.user.update({
      where: { id: user.id },
      data: {
        upgradeRequestPending: true,
        condicionIva,
        razonSocial,
        domicilio
      }
    })

    console.log('✅ Usuario marcado con solicitud pendiente')

    // ✅ RESPUESTA EXITOSA
    return res.status(200).json({
      message: 'Solicitud enviada exitosamente',
      success: true
    })

  } catch (error) {
    console.error('❌ Error en /api/upgrade/request:', error)
    return res.status(500).json({
      error: 'Error al procesar la solicitud',
      details: error.message
    })
  }
}