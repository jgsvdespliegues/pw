// src/pages/api/auth/forgot-password.js
import { PrismaClient } from '@prisma/client'
import { sendPasswordResetEmail } from '../../../lib/email'
import crypto from 'crypto'

const prisma = new PrismaClient()

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    const { email, storeName, firstName, lastName } = req.body

    // Validar que los campos obligatorios estén presentes
    if (!email || !email.trim()) {
      return res.status(400).json({ error: 'El email es obligatorio' })
    }

    if (!storeName || !storeName.trim()) {
      return res.status(400).json({ error: 'El nombre de tienda es obligatorio' })
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Formato de email inválido' })
    }

    // Buscar account con una store que coincida
    const cleanEmail = email.toLowerCase().trim()
    const cleanStoreName = storeName.toLowerCase().trim()

    const account = await prisma.account.findUnique({
      where: { email: cleanEmail },
      include: {
        stores: {
          where: {
            OR: [
              { storeName: cleanStoreName },
              { storeTitle: { contains: storeName.trim(), mode: 'insensitive' } }
            ]
          }
        }
      }
    })

    console.log('🔍 [forgot-password] Account encontrado:', account ? account.email : 'No')
    console.log('🏪 [forgot-password] Stores coincidentes:', account?.stores?.length || 0)

    // Por seguridad, siempre devolvemos el mismo mensaje
    // (no revelamos si la combinación de datos existe o no)
    const successMessage = 'Si los datos ingresados coinciden con una cuenta registrada, recibirás las instrucciones de recuperación en tu email.'

    // Si el account no existe o no tiene stores que coincidan, devolvemos success pero no enviamos email
    if (!account || account.stores.length === 0) {
      return res.status(200).json({ message: successMessage })
    }

    const store = account.stores[0] // Tomar la primera store que coincida

    // Validaciones adicionales opcionales (nombre y apellido)
    if (firstName && firstName.trim() && account.nombre) {
      if (account.nombre.toLowerCase() !== firstName.trim().toLowerCase()) {
        return res.status(200).json({ message: successMessage })
      }
    }

    if (lastName && lastName.trim() && account.apellido) {
      if (account.apellido.toLowerCase() !== lastName.trim().toLowerCase()) {
        return res.status(200).json({ message: successMessage })
      }
    }

    // Generar token único para reset de contraseña
    const resetToken = crypto.randomBytes(32).toString('hex')
    const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000) // 1 hora

    // Guardar el token en Account
    await prisma.account.update({
      where: { id: account.id },
      data: {
        resetToken,
        resetTokenExpiry
      }
    })

    console.log('✅ [forgot-password] Token generado para:', account.email)

    // Enviar email de recuperación
    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${resetToken}`

    const emailResult = await sendPasswordResetEmail(
      account.email,
      store.storeTitle,
      resetUrl
    )

    if (!emailResult.success) {
      console.error('Error sending reset email:', emailResult.error)
      // No revelamos el error específico al usuario
      return res.status(500).json({ error: 'Error enviando el email de recuperación' })
    }

    console.log(`✅ [forgot-password] Email enviado a: ${account.email} para tienda: ${store.storeTitle}`)

    return res.status(200).json({ message: successMessage })

  } catch (error) {
    console.error('Forgot password error:', error)
    return res.status(500).json({ error: 'Error interno del servidor' })
  } finally {
    await prisma.$disconnect()
  }
}