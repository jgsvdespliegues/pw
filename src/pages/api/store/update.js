import prisma from '../../../lib/prisma'
import { requireEditingPermission } from '../../../middleware/auth'

async function handler(req, res) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    const {
      storeTitle,
      storeDescription,
      headerImage,
      instagramUrl,
      facebookUrl,
      whatsappNumber,
      websiteUrl,
    } = req.body

    // Validaciones básicas
    if (!storeTitle || storeTitle.trim().length === 0) {
      return res.status(400).json({ error: 'El título de la tienda es obligatorio' })
    }

    // Actualizar la tienda
    const updatedStore = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        storeTitle: storeTitle.trim(),
        storeDescription: storeDescription?.trim() || null,
        headerImage: headerImage || null,
        instagramUrl: instagramUrl?.trim() || null,
        facebookUrl: facebookUrl?.trim() || null,
        whatsappNumber: whatsappNumber?.trim() || null,
        websiteUrl: websiteUrl?.trim() || null,
      },
      select: {
        id: true,
        storeName: true,
        storeTitle: true,
        storeDescription: true,
        headerImage: true,
        instagramUrl: true,
        facebookUrl: true,
        whatsappNumber: true,
        websiteUrl: true,
      },
    })

    res.status(200).json({
      message: 'Tienda actualizada exitosamente',
      store: updatedStore,
    })
  } catch (error) {
    console.error('Update store error:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}

export default requireEditingPermission(handler)