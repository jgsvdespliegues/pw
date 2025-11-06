import prisma from '../../../lib/prisma'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    const { storeName } = req.query

    if (!storeName) {
      return res.status(400).json({ error: 'Nombre de tienda requerido' })
    }

    // Buscar la tienda y sus cards activas
    const store = await prisma.store.findUnique({
      where: {
        storeName: storeName,
      },
      include: {
        account: {
          select: {
            isEmailVerified: true,
            isBlocked: true
          }
        },
        cards: {
          where: { isActive: true },
          select: {
            id: true,
            title: true,
            description: true,
            image1: true,
            image2: true,
            image3: true,
            order: true,
            createdAt: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
      },
    })

    // Verificar que la tienda existe y el account está verificado
    if (!store || !store.account.isEmailVerified || store.account.isBlocked) {
      return res.status(404).json({ error: 'Tienda no encontrada' })
    }

    // Verificar si la tienda debe estar visible (no expirada)
    if (store.isEditingEnabled && store.editingEnabledAt) {
      const now = new Date()
      const enabledDate = new Date(store.editingEnabledAt)
      const expirationDate = new Date(enabledDate.getTime() + 30 * 24 * 60 * 60 * 1000)

      if (now > expirationDate) {
        return res.status(403).json({ error: 'Esta tienda ya no está disponible' })
      }
    } else if (!store.isEditingEnabled) {
      return res.status(403).json({ error: 'Esta tienda aún no está habilitada' })
    }

    // Formatear respuesta (remover datos del account de la respuesta)
    const { account, ...storeData } = store

    res.status(200).json(storeData)
  } catch (error) {
    console.error('Get store error:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}