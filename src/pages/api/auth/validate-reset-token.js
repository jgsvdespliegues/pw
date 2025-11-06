// src/pages/api/auth/validate-reset-token.js
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    const { token } = req.body

    // Validar que el token esté presente
    if (!token || !token.trim()) {
      return res.status(400).json({ error: 'Token es obligatorio' })
    }

    // Buscar el account con el token
    const account = await prisma.account.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: {
          gt: new Date() // Token no debe estar expirado
        }
      },
      include: {
        stores: {
          take: 1 // Solo necesitamos una store para mostrar info
        }
      }
    })

    console.log('🔍 [validate-reset-token] Account encontrado:', account ? account.email : 'No')

    if (!account) {
      return res.status(400).json({ error: 'Token inválido o expirado' })
    }

    const store = account.stores[0]

    // Token válido - devolver información básica del usuario
    return res.status(200).json({
      message: 'Token válido',
      user: {
        email: account.email,
        storeName: store?.storeName || '',
        storeTitle: store?.storeTitle || ''
      }
    })

  } catch (error) {
    console.error('Validate reset token error:', error)
    return res.status(500).json({ error: 'Error interno del servidor' })
  } finally {
    await prisma.$disconnect()
  }
}