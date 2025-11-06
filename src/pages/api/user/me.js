import prisma from '../../../lib/prisma'
import jwt from 'jsonwebtoken'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    const token = req.headers.authorization?.replace('Bearer ', '')

    if (!token) {
      return res.status(401).json({ error: 'No autorizado' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        nombre: true,
        apellido: true,
        telefono: true,
        dniCuit: true,
        condicionIva: true,
        razonSocial: true,
        domicilio: true,
        storeName: true,
        storeTitle: true,
        planType: true,
        upgradeRequestPending: true
      }
    })

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }

    return res.status(200).json({ user })

  } catch (error) {
    console.error('Error obteniendo datos del usuario:', error)
    return res.status(500).json({ error: 'Error del servidor' })
  }
}