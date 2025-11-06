// src/pages/api/auth/reset-password.js
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    const { token, password } = req.body

    // Validaciones básicas
    if (!token || !token.trim()) {
      return res.status(400).json({ error: 'Token es obligatorio' })
    }

    if (!password || !password.trim()) {
      return res.status(400).json({ error: 'La contraseña es obligatoria' })
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' })
    }

    // Buscar el account con el token válido
    const account = await prisma.account.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: {
          gt: new Date() // Token no debe estar expirado
        }
      }
    })

    console.log('🔍 [reset-password] Account encontrado:', account ? account.email : 'No')

    if (!account) {
      return res.status(400).json({ error: 'Token inválido o expirado' })
    }

    // Hashear la nueva contraseña
    const saltRounds = 12
    const hashedPassword = await bcrypt.hash(password, saltRounds)

    // Actualizar la contraseña en Account y limpiar el token
    await prisma.account.update({
      where: { id: account.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
        updatedAt: new Date()
      }
    })

    console.log('✅ [reset-password] Contraseña actualizada para:', account.email)

    return res.status(200).json({ 
      message: 'Contraseña restablecida exitosamente' 
    })

  } catch (error) {
    console.error('Reset password error:', error)
    return res.status(500).json({ error: 'Error interno del servidor' })
  } finally {
    await prisma.$disconnect()
  }
}