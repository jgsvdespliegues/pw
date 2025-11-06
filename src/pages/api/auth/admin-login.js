import prisma from '../../../lib/prisma'
import { verifyPassword, generateToken, hashPassword } from '../../../lib/auth'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son obligatorios' })
    }

    // CAMBIO: Buscar en la tabla users con isAdmin = true
    const admin = await prisma.user.findUnique({
      where: { email }
    })

    if (!admin || !admin.isAdmin) {
      return res.status(401).json({ error: 'Credenciales inválidas' })
    }

    // Verificar contraseña
    const isPasswordValid = await verifyPassword(password, admin.password)

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Credenciales inválidas' })
    }

    // Generar token con userId (no adminId) para compatibilidad con middleware
    const token = generateToken({ userId: admin.id, isAdmin: true, type: 'admin' })

    res.status(200).json({
      token,
      admin: {
        id: admin.id,
        email: admin.email
      }
    })

  } catch (error) {
    console.error('Admin login error:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}