import prisma from '../../../lib/prisma'
import jwt from 'jsonwebtoken'
import nodemailer from 'nodemailer'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    // ✅ Autenticación manual (sin middleware)
    const token = req.headers.authorization?.replace('Bearer ', '')
    
    if (!token) {
      return res.status(401).json({ error: 'No autorizado' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Buscar admin (puede estar en Account o User legacy)
    let admin = await prisma.account.findUnique({
      where: { id: decoded.userId }
    })

    if (!admin) {
      // Intentar con User legacy
      admin = await prisma.user.findUnique({
        where: { id: decoded.userId }
      })
    }

    if (!admin) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }

    // ✅ Verificar que es admin
    if (!admin.isAdmin) {
      return res.status(403).json({ error: 'Acceso denegado. Solo administradores.' })
    }

    const { userId, storeId } = req.body

    // Soportar tanto userId como storeId
    const targetId = storeId || userId

    if (!targetId) {
      return res.status(400).json({ error: 'storeId es requerido' })
    }

    // Obtener store con su account
    const store = await prisma.store.findUnique({
      where: { id: targetId },
      include: {
        account: {
          select: {
            email: true,
            nombre: true
          }
        }
      }
    })

    if (!store) {
      return res.status(404).json({ error: 'Tienda no encontrada' })
    }

    console.log(`🌟 Activando plan Full para: ${store.account.email} (@${store.storeName})`)

    // ✅ Activar plan Full por 30 días
    const now = new Date()
    const endDate = new Date(now)
    endDate.setDate(endDate.getDate() + 30)

    await prisma.store.update({
      where: { id: targetId },
      data: {
        planType: 'full',
        planStartDate: now,
        planEndDate: endDate,
        isEditingEnabled: true,
        editingExpiresAt: endDate,
        upgradeRequestPending: false // ✅ Quitar pending
      }
    })

    // Desbloquear account si estaba bloqueado
    await prisma.account.update({
      where: { id: store.accountId },
      data: { isBlocked: false }
    })

    console.log(`✅ Plan Full activado para ${store.account.email} hasta ${endDate.toLocaleDateString('es-AR')}`)

    // ✅ Configurar transporter con SendGrid
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT),
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    })

    // ✅ CORRECCIÓN: Usar email verificado en SendGrid
    const fromAddress = process.env.EMAIL_FROM || `"Publica Web" <soporte@publica-web.com.ar>`
    const replyToAddress = 'soporte@publica-web.com.ar'

    console.log('📧 Configuración de email para confirmación:')
    console.log('  - From:', fromAddress)
    console.log('  - To:', store.account.email)

    const confirmationEmailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 30px 20px; text-align: center; border-radius: 8px; }
          .content { background: #f9fafb; padding: 30px 20px; border-radius: 8px; margin-top: 20px; }
          .highlight { background: #dbeafe; padding: 20px; border-radius: 8px; border-left: 4px solid #3b82f6; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          .cta-button { display: inline-block; background: #6366f1; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0; font-size: 2rem;">🎉 ¡Plan Full Activado!</h1>
          </div>
          <div class="content">
            <p>Hola <strong>${store.account.nombre || 'Usuario'}</strong>,</p>
            
            <div class="highlight">
              <h2 style="margin-top: 0; color: #1e40af;">✨ ¡Felicitaciones!</h2>
              <p style="margin-bottom: 0; font-size: 1.1rem;">Tu plan Full ha sido activado exitosamente. Ahora puedes disfrutar de 30 días completos de nuestra plataforma con todas las funcionalidades premium.</p>
            </div>
            
            <h3 style="color: #6366f1;">🎁 Tus Beneficios:</h3>
            <ul>
              <li><strong>30 días de servicio Full</strong>, al finalizar, contás con 5 días más para renovar, antes de que se elimine tu tienda de la plataforma</li>
              <li><strong>Personalización total</strong> de tu tienda, podés editarla cuantas veces quieras</li>
              <li><strong>Hasta 10 cards/productos</strong> para mostrar tu catálogo completo</li>
              <li><strong>Links a redes sociales</strong> (Instagram, Facebook, WhatsApp, Web)</li>
              <li><strong>Soporte prioritario</strong> ante cualquier inconveniente</li>
            </ul>
            
            <p style="margin-top: 30px;">Tu plan estará activo hasta el <strong>${endDate.toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric' })}</strong>.</p>
            
            <p style="background: white; padding: 15px; border-radius: 8px; border-left: 4px solid #10b981;">
              💡 <strong>Tip:</strong> Aprovecha al máximo estos 30 días para configurar tu tienda, agregar todos tus productos y compartir el link con tus clientes.
            </p>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/${store.storeName}/admin"
                 class="cta-button">
                Ir a Mi Panel Admin
              </a>
            </div>

            <p style="margin-top: 30px;">¡Gracias por confiar en nosotros!</p>

            <p style="margin-top: 30px;">Saludos,<br><strong>Equipo de Publica Web</strong></p>
          </div>
          <div class="footer">
            <p>Si tienes alguna consulta, responde este email.</p>
          </div>
        </div>
      </body>
      </html>
    `

    // ✅ CORRECCIÓN: Enviar con from address verificado
    await transporter.sendMail({
      from: fromAddress,
      replyTo: replyToAddress,
      to: store.account.email,
      subject: '🎉 ¡Tu Plan Full está Activo! - Publica Web',
      html: confirmationEmailHtml
    })

    console.log('✅ Email de confirmación enviado a:', store.account.email)

    return res.status(200).json({
      message: 'Plan Full activado exitosamente',
      user: {
        id: store.id,
        email: store.account.email,
        planType: 'full',
        planEndDate: endDate
      }
    })

  } catch (error) {
    console.error('❌ Error activando plan Full:', error)
    return res.status(500).json({
      error: 'Error al activar el plan',
      details: error.message
    })
  }
}