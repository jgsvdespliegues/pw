import { PrismaClient } from '@prisma/client'
import crypto from 'crypto'
import nodemailer from 'nodemailer'
import { requireAuth } from '../../../middleware/auth'

const prisma = new PrismaClient()

async function sendAdminVerificationEmail(email, storeName, verificationUrl) {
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

    const htmlContent = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verificar Email - Publica Web</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #0a0a0a; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #1a1a1a; color: #ffffff;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
                <h1 style="margin: 0; font-size: 28px; font-weight: bold; color: #ffffff;">
                    Publica Web
                </h1>
                <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9; color: #ffffff;">
                    Verificación de Email
                </p>
            </div>

            <div style="padding: 40px 30px;">
                <h2 style="color: #ffffff; margin: 0 0 20px 0; font-size: 24px;">
                    ¡Hola! 👋
                </h2>
                
                <p style="color: #cccccc; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                    Parece que aún no has verificado tu email para tu tienda <strong style="color: #667eea;">"${storeName}"</strong>.
                </p>

                <p style="color: #cccccc; line-height: 1.6; margin: 0 0 30px 0; font-size: 16px;">
                    Para completar tu registro y comenzar a usar tu tienda, necesitas verificar tu dirección de email haciendo clic en el siguiente botón:
                </p>

                <div style="text-align: center; margin: 40px 0;">
                    <a href="${verificationUrl}" 
                       style="display: inline-block; 
                              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                              color: #ffffff; 
                              text-decoration: none; 
                              padding: 16px 32px; 
                              border-radius: 8px; 
                              font-weight: bold; 
                              font-size: 16px;
                              box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);">
                        ✅ Verificar mi email
                    </a>
                </div>

                <div style="background-color: #2a2a2a; padding: 20px; border-radius: 8px; margin: 30px 0;">
                    <p style="color: #cccccc; margin: 0 0 10px 0; font-size: 14px;">
                        <strong>🔗 Enlace alternativo:</strong>
                    </p>
                    <p style="color: #667eea; word-break: break-all; margin: 0; font-size: 13px;">
                        ${verificationUrl}
                    </p>
                    <p style="color: #999999; margin: 10px 0 0 0; font-size: 12px;">
                        Si el botón no funciona, copia y pega este enlace en tu navegador.
                    </p>
                </div>

                <p style="color: #cccccc; margin: 30px 0 0 0; font-size: 16px;">
                    <strong>Saludos,<br>Equipo Publica Web</strong>
                </p>
            </div>

            <div style="background-color: #0f0f0f; padding: 20px 30px; border-top: 1px solid #333333;">
                <p style="color: #666666; font-size: 12px; margin: 0; text-align: center;">
                    © 2024 Publica Web. Todos los derechos reservados.
                </p>
            </div>
        </div>
    </body>
    </html>`

    await transporter.sendMail({
      from: `"Publica Web" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Verificar tu email - Publica Web',
      html: htmlContent,
    })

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

    console.log('=== RESEND VERIFICATION API CALLED ===')

    const { userId, email, storeName, storeTitle } = req.body

    if (!userId || !email) {
      return res.status(400).json({ error: 'ID de usuario y email son obligatorios' })
    }

    const user = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }

    if (user.isEmailVerified) {
      return res.status(400).json({ error: 'Este usuario ya tiene su email verificado' })
    }

    const newVerificationToken = crypto.randomBytes(32).toString('hex')

    await prisma.user.update({
      where: { id: userId },
      data: {
        verificationToken: newVerificationToken,
        updatedAt: new Date()
      }
    })

    const verificationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/verify-email?token=${newVerificationToken}`

    const emailResult = await sendAdminVerificationEmail(
      email,
      storeTitle || storeName,
      verificationUrl
    )

    if (!emailResult.success) {
      return res.status(500).json({ 
        error: 'Error enviando el email de verificación' 
      })
    }

    console.log(`✅ Verification email sent to: ${email}`)

    return res.status(200).json({
      message: 'Email de verificación reenviado exitosamente',
      email: email,
      storeName: storeName
    })

  } catch (error) {
    console.error('Resend verification error:', error)
    return res.status(500).json({ error: 'Error interno del servidor' })
  } finally {
    await prisma.$disconnect()
  }
}