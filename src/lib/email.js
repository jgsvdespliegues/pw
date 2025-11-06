// src/lib/email.js
import nodemailer from 'nodemailer'

// Configurar el transportador de email
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

// ✅ Remitente corporativo
const fromAddress = process.env.EMAIL_FROM || `"Publica Web" <soporte@publica-web.com.ar>`
const replyToAddress = 'soporte@publica-web.com.ar'

// ✅ NUEVA FUNCIÓN: Template base con logo (OPTIMIZADO)
function createEmailTemplate(content, title = "Publica Web") {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${title}</title></head><body style="margin:0;padding:0;background-color:#0a0a0a;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;"><div style="max-width:600px;margin:0 auto;background-color:#1a1a1a;color:#ffffff;"><div style="background:linear-gradient(135deg, #1f0b3b 0%, #0c0834 100%);padding:25px 20px;text-align:center;"><img src="https://res.cloudinary.com/dyfw7jukd/image/upload/v1760911405/BannerBtransparent_bpehte.png" alt="Publica Web" style="max-width:320px;height:auto;margin-bottom:8px;display:block;margin-left:auto;margin-right:auto;"></div><div style="padding:25px 20px;">${content}</div><div style="background-color:#0f0f0f;padding:12px 20px;border-top:1px solid #333333;"><p style="color:#666666;font-size:10px;margin:0;text-align:center;line-height:1.3;">©2025 Publica Web - Todos los derechos reservados.<br>Desarrollado por Sigma-Dev by Juan G. Soto</p></div></div></body></html>`
}

export const sendVerificationEmail = async (email, storeName, verificationUrl) => {
  const content = `
    <h2 style="color: #ffffff; margin: 0 0 12px 0; font-size: 20px;">
        ¡Bienvenido a Publica Web! 👋
    </h2>
    
    <p style="color: #cccccc; line-height: 1.4; margin: 0 0 12px 0; font-size: 14px;">
        Hola,
    </p>
    
    <p style="color: #cccccc; line-height: 1.4; margin: 0 0 12px 0; font-size: 14px;">
        Gracias por registrar tu tienda <strong style="color: #667eea;">"${storeName}"</strong> en Publica Web.
    </p>

    <p style="color: #cccccc; line-height: 1.4; margin: 0 0 15px 0; font-size: 14px;">
        Para completar tu registro, necesitas verificar tu dirección de email.
    </p>

    <!-- Verification Button -->
    <div style="text-align: center; margin: 20px 0;">
        <a href="${verificationUrl}" 
           style="display: inline-block; 
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                  color: #ffffff; 
                  text-decoration: none; 
                  padding: 12px 24px; 
                  border-radius: 6px; 
                  font-weight: bold; 
                  font-size: 14px;
                  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);">
            ✅ Verificar mi email
        </a>
    </div>

    <div style="background-color: #2a2a2a; padding: 12px; border-radius: 6px; margin: 15px 0;">
        <p style="color: #cccccc; margin: 0 0 6px 0; font-size: 12px;">
            <strong>🔗 Si no puedes hacer clic en el botón, copia y pega este enlace:</strong>
        </p>
        <p style="color: #667eea; word-break: break-all; margin: 0; font-size: 11px;">
            ${verificationUrl}
        </p>
    </div>

    <div style="background-color: #2d1b69; padding: 10px; border-radius: 6px; margin: 12px 0; border-left: 3px solid #667eea;">
        <p style="color: #ffd700; margin: 0 0 3px 0; font-size: 12px; font-weight: bold;">
            ⏰ Información importante:
        </p>
        <p style="color: #cccccc; margin: 0; font-size: 11px; line-height: 1.3;">
            Este enlace expira en 24 horas por seguridad.
        </p>
    </div>

    <p style="color: #cccccc; margin: 10px 0 0 0; font-size: 14px;">
        <strong>Saludos,<br>Equipo Publica Web</strong>
    </p>
  `

  const mailOptions = {
    from: fromAddress,
    replyTo: replyToAddress,
    to: email,
    subject: 'Verifica tu email - Publica Web',
    html: createEmailTemplate(content, 'Verifica tu email - Publica Web'),
  }

  try {
    await transporter.sendMail(mailOptions)
    return { success: true }
  } catch (error) {
    console.error('Error sending verification email:', error)
    return { success: false, error: error.message }
  }
}

export const sendPasswordResetEmail = async (email, storeTitle, resetUrl) => {
  const content = `
    <div style="text-align: center; margin-bottom: 20px;">
        <div style="background-color: #dc2626; padding: 12px; border-radius: 50%; display: inline-block; margin-bottom: 10px;">
            <span style="font-size: 32px;">🔐</span>
        </div>
        <h2 style="color: #ffffff; margin: 0; font-size: 22px;">
            Restablecer Contraseña
        </h2>
    </div>
    
    <p style="color: #cccccc; line-height: 1.5; margin: 0 0 15px 0; font-size: 15px;">
        Hola,
    </p>
    
    <p style="color: #cccccc; line-height: 1.5; margin: 0 0 15px 0; font-size: 15px;">
        Recibimos una solicitud para restablecer la contraseña de tu tienda <strong style="color: #667eea;">"${storeTitle}"</strong>.
    </p>

    <p style="color: #cccccc; line-height: 1.5; margin: 0 0 20px 0; font-size: 15px;">
        Si no solicitaste este cambio, puedes ignorar este email.
    </p>

    <div style="text-align: center; margin: 25px 0;">
        <a href="${resetUrl}" 
           style="display: inline-block; 
                  background: #dc2626; 
                  color: #ffffff; 
                  text-decoration: none; 
                  padding: 14px 28px; 
                  border-radius: 6px; 
                  font-weight: bold; 
                  font-size: 15px;
                  box-shadow: 0 3px 12px rgba(220, 38, 38, 0.3);">
            🔑 Restablecer Contraseña
        </a>
    </div>

    <div style="background-color: #2d1b69; padding: 12px; border-radius: 6px; margin: 15px 0; border-left: 3px solid #dc2626;">
        <p style="color: #ffd700; margin: 0 0 5px 0; font-size: 13px; font-weight: bold;">
            ⏰ Importante:
        </p>
        <p style="color: #cccccc; margin: 0; font-size: 12px; line-height: 1.4;">
            Este enlace expira en 1 hora por seguridad.
        </p>
    </div>

    <p style="color: #cccccc; margin: 15px 0 0 0; font-size: 15px;">
        <strong>Saludos,<br>Equipo Publica Web</strong>
    </p>
  `

  const mailOptions = {
    from: fromAddress,
    replyTo: replyToAddress,
    to: email,
    subject: 'Restablecer contraseña - Publica Web',
    html: createEmailTemplate(content, 'Restablecer contraseña - Publica Web'),
  }

  try {
    await transporter.sendMail(mailOptions)
    return { success: true }
  } catch (error) {
    console.error('Error sending password reset email:', error)
    return { success: false, error: error.message }
  }
}

export const sendCustomEmail = async (to, subject, message, userName) => {
  const content = `
    <div style="color: #cccccc; line-height: 1.6; margin: 0 0 30px 0; font-size: 16px;">
        ${message.replace(/\n/g, '<br>')}
    </div>

    <p style="color: #cccccc; font-size: 16px; margin: 30px 0 0 0;">
        <strong>Saludos,<br>Equipo Publica Web</strong>
    </p>
  `

  const mailOptions = {
    from: fromAddress,
    replyTo: replyToAddress,
    to: to,
    subject: subject,
    html: createEmailTemplate(content, subject),
  }

  try {
    await transporter.sendMail(mailOptions)
    return { success: true }
  } catch (error) {
    console.error('Error sending custom email:', error)
    return { success: false, error: error.message }
  }
}

export const sendNotificationToAdmin = async (userEmail, storeName) => {
  const mailOptions = {
    from: fromAddress, // ✅ CAMBIADO: Usa EMAIL_FROM
    replyTo: replyToAddress, // ✅ NUEVO
    to: process.env.ADMIN_EMAIL,
    subject: 'Nuevo usuario registrado - Publica Web',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #1f2937;">Nuevo usuario registrado</h2>
        <p><strong>Email:</strong> ${userEmail}</p>
        <p><strong>Tienda:</strong> ${storeName}</p>
        <p><strong>Fecha:</strong> ${new Date().toLocaleString('es-ES')}</p>
        <p>El usuario ha verificado su email y está esperando aprobación para comenzar a editar su tienda.</p>
      </div>
    `,
  }

  try {
    await transporter.sendMail(mailOptions)
  } catch (error) {
    console.error('Error sending admin notification:', error)
  }
}