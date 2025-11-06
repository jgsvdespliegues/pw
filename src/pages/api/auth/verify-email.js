// src/pages/api/auth/verify-email.js
import { PrismaClient } from '@prisma/client'
import { sendNotificationToAdmin } from '../../../lib/email'

const prisma = new PrismaClient()

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    const { token } = req.body

    if (!token || !token.trim()) {
      return res.status(400).json({ error: 'Token requerido' })
    }

    // Buscar el usuario con el token de verificación
    const user = await prisma.user.findFirst({
      where: { 
        verificationToken: token,
        isEmailVerified: false // Solo usuarios no verificados
      }
    })

    if (!user) {
      return res.status(400).json({ error: 'Token inválido o usuario ya verificado' })
    }

    // Verificar el email del usuario y limpiar el token
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { 
        isEmailVerified: true,
        verificationToken: null, // Limpiar token después de usar
        updatedAt: new Date()
      }
    })

    console.log(`Email verificado para usuario: ${user.email}`)

    // Intentar notificar al administrador (no bloquear si falla)
    try {
      await sendNotificationToAdmin(user.email, user.storeTitle)
      console.log(`Notificación enviada al admin para: ${user.email}`)
    } catch (emailError) {
      console.error('Error enviando notificación al admin:', emailError)
      // No devolver error al usuario
    }

    res.status(200).json({
      message: 'Email verificado exitosamente. Espera la aprobación del administrador para comenzar a editar tu tienda.',
      user: {
        email: updatedUser.email,
        storeTitle: updatedUser.storeTitle,
        storeName: updatedUser.storeName,
        isEmailVerified: updatedUser.isEmailVerified
      }
    })

  } catch (error) {
    console.error('Verify email error:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  } finally {
    await prisma.$disconnect()
  }
}