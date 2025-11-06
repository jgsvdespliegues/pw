import { requireAuth } from '../../../middleware/auth'
import nodemailer from 'nodemailer'

// Template HTML base para todos los emails
function createEmailTemplate(content, title = "Publica Web") {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${title}</title></head><body style="margin:0;padding:0;background-color:#0a0a0a;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;"><div style="max-width:600px;margin:0 auto;background-color:#1a1a1a;color:#ffffff;"><div style="background:linear-gradient(135deg, #1f0b3b 0%, #0c0834 100%);padding:25px 20px;text-align:center;"><img src="https://res.cloudinary.com/dyfw7jukd/image/upload/v1760911405/BannerBtransparent_bpehte.png" alt="Publica Web" style="max-width:320px;height:auto;margin-bottom:8px;display:block;margin-left:auto;margin-right:auto;"></div><div style="padding:25px 20px;">${content}</div><div style="background-color:#0f0f0f;padding:12px 20px;border-top:1px solid #333333;"><p style="color:#666666;font-size:10px;margin:0;text-align:center;line-height:1.3;">Si tienes alguna consulta, contáctanos respondiendo este email.<br>©2025 Publica Web - Todos los derechos reservados.<br>Desarrollado por Sigma-Dev by Juan G. Soto</p></div></div></body></html>`
}

// Template para información de tienda
function createStoreInfoContent(storeTitle, storeName) {
  return `<h2 style="color:#ffffff;margin:0 0 15px 0;font-size:20px;">¡Hola! 👋</h2><p style="color:#cccccc;line-height:1.5;margin:0 0 15px 0;font-size:15px;">Ya puedes comenzar a utilizar tu tienda digital <strong style="color:#667eea;">"${storeTitle}"</strong>.</p><p style="color:#cccccc;line-height:1.5;margin:0 0 20px 0;font-size:15px;">Para comenzar a utilizarla debes ingresar al siguiente enlace de administración:</p><div style="text-align:center;margin:25px 0;"><a href="http://localhost:3000/${storeName}/login" style="display:inline-block;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:#ffffff;text-decoration:none;padding:14px 28px;border-radius:6px;font-weight:bold;font-size:15px;box-shadow:0 4px 15px rgba(102,126,234,0.3);">🔐 Acceder a mi tienda</a></div><div style="background-color:#2a2a2a;padding:15px;border-radius:6px;margin:20px 0;"><p style="color:#cccccc;margin:0 0 8px 0;font-size:13px;"><strong>🔗 Enlace de administración:</strong></p><p style="color:#667eea;word-break:break-all;margin:0 0 12px 0;font-size:12px;">http://localhost:3000/${storeName}/login</p><p style="color:#cccccc;margin:0 0 8px 0;font-size:13px;"><strong>🌐 Enlace público:</strong></p><p style="color:#667eea;word-break:break-all;margin:0;font-size:12px;">http://localhost:3000/${storeName}</p></div><div style="background-color:#2d1b69;padding:12px;border-radius:6px;margin:15px 0;border-left:4px solid #667eea;"><p style="color:#ffd700;margin:0 0 3px 0;font-size:12px;font-weight:bold;">⚠️ Información importante:</p><p style="color:#cccccc;margin:0;font-size:11px;">Recuerda no pasar esta información a ninguna persona, ya que con ella tendrán acceso a la administración de toda tu tienda.</p></div><p style="color:#cccccc;margin:20px 0 0 0;font-size:15px;"><strong>Saludos,<br>Equipo Publica Web.</strong></p>`
}

// Template para mensaje personalizado
function createCustomMessageContent(message, hasAttachment = false) {
  const linesToFilter = ['Si tienes alguna consulta, no dudes en contactarnos.','Saludos','Equipo Publica Web','Saludos,','Equipo Publica web']
  const lines = message.split('\n').filter(line => {
    const trimmedLine = line.trim()
    return !linesToFilter.some(filterLine => trimmedLine === filterLine)
  })
  const cleanMessage = lines.join('\n').trim()
  const formattedMessage = cleanMessage.replace(/\n/g, '<br>')
  return `<div style="color:#cccccc;line-height:1.6;margin:0 0 20px 0;font-size:15px;">${formattedMessage}</div>${hasAttachment ? `<div style="background-color:#2a2a2a;padding:12px;border-radius:6px;margin:15px 0;border-left:4px solid #667eea;"><p style="color:#cccccc;margin:0;font-size:13px;">📎 Este email incluye un archivo adjunto</p></div>` : ''}<p style="color:#cccccc;font-size:15px;margin:20px 0 0 0;"><strong>Saludos,<br>Equipo Publica Web</strong></p>`
}

// ✅ NUEVA FUNCIÓN: Procesar archivo adjunto
function processAttachment(attachment) {
  if (!attachment || !attachment.data) return null

  try {
    // Extraer el contenido base64 (quitar el prefijo data:mime;base64,)
    const base64Data = attachment.data.includes('base64,')
      ? attachment.data.split('base64,')[1]
      : attachment.data

    return {
      filename: attachment.name,
      content: base64Data,
      encoding: 'base64',
      contentType: attachment.type
    }
  } catch (error) {
    console.error('Error processing attachment:', error)
    return null
  }
}

// ✅ FUNCIÓN ACTUALIZADA: Enviar email con soporte para adjuntos
async function sendCustomEmail(to, subject, message, userName, emailType, storeName, storeTitle, attachment = null) {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT || 587,
      secure: process.env.EMAIL_PORT === '465',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    })

    // ✅ NUEVO: Usar EMAIL_FROM o fallback
    const fromAddress = process.env.EMAIL_FROM || `"Publica Web" <${process.env.EMAIL_USER}>`
    const replyToAddress = 'soporte@publica-web.com.ar'

    // ✅ LOGS DE DIAGNÓSTICO - AGREGAR AQUÍ
    console.log('===== ANTES DE CREAR MAILOPTIONS =====')
    console.log('to:', to)
    console.log('subject:', subject)
    console.log('message:', message)
    console.log('fromAddress:', fromAddress)
    console.log('replyToAddress:', replyToAddress)
    console.log('====================================')

    let htmlContent
    const hasAttachment = !!attachment

    if (emailType === 'store_info') {
      const content = createStoreInfoContent(storeTitle || userName, storeName)
      htmlContent = createEmailTemplate(content, `Información de tu tienda - Publica Web`)
    } else {
      const content = createCustomMessageContent(message, hasAttachment)
      htmlContent = createEmailTemplate(content, subject)
    }

    const mailOptions = {
      from: fromAddress,
      replyTo: replyToAddress,    // ✅ CORRECTO: Usa replyToAddress
      to: to,                      // ✅ AGREGADO: Campo que falta
      subject: subject,
      html: htmlContent,
    }

    // ✅ LOG DESPUÉS DE CREAR MAILOPTIONS
    console.log('===== MAILOPTIONS CREADO =====')
    console.log('mailOptions.to:', mailOptions.to)
    console.log('mailOptions.from:', mailOptions.from)
    console.log('==============================')

    // ✅ NUEVO: Agregar adjunto si existe
    if (attachment) {
      const processedAttachment = processAttachment(attachment)
      if (processedAttachment) {
        mailOptions.attachments = [processedAttachment]
        console.log(`📎 Adjuntando archivo: ${processedAttachment.filename} (${attachment.type})`)
      } else {
        console.warn('⚠️ No se pudo procesar el archivo adjunto')
      }
    }

    await transporter.sendMail(mailOptions)
    return { success: true }
  } catch (error) {
    console.error('Email sending error:', error)
    return { success: false, error: error.message }
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    // Verificar autenticación de admin
    const auth = await requireAuth(req, res, true)
    if (!auth) return

    console.log('=== SEND EMAIL API CALLED ===')
    console.log('Request body keys:', Object.keys(req.body))

    const {
      to,
      subject,
      message,
      userName,
      emailType,
      storeName,
      storeTitle,
      attachment // ✅ NUEVO: Recibir adjunto
    } = req.body

    if (!to || !subject || !message) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' })
    }

    console.log(`Sending ${emailType || 'custom'} email to: ${to}`)
    if (attachment) {
      console.log(`📎 Con adjunto: ${attachment.name} (${(attachment.size / 1024).toFixed(2)} KB)`)
    }

    // ✅ ACTUALIZADO: Pasar attachment a la función
    const result = await sendCustomEmail(
      to,
      subject,
      message,
      userName,
      emailType,
      storeName,
      storeTitle,
      attachment // ✅ NUEVO: Pasar adjunto
    )

    if (result.success) {
      console.log(`✅ Email sent successfully to: ${to}${attachment ? ' (con adjunto)' : ''}`)
      return res.status(200).json({
        message: 'Email enviado exitosamente',
        withAttachment: !!attachment
      })
    } else {
      console.error('Email sending failed:', result.error)
      return res.status(500).json({ error: 'Error enviando el email' })
    }
  } catch (error) {
    console.error('Send email error:', error)
    return res.status(500).json({ error: 'Error interno del servidor' })
  }
}