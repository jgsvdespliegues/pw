import { requireAuth } from '../../../middleware/auth'

async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    // El middleware requireAuth ya validó el token y agregó req.user
    const { checkEditingPermission } = await import('../../../lib/auth')
    const permissionCheck = checkEditingPermission(req.user)

    res.status(200).json({
      user: {
        ...req.user,
        editingPermission: permissionCheck,
      },
    })
  } catch (error) {
    console.error('Verify token error:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}

export default requireAuth(handler)