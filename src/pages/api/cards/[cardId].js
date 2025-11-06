import prisma from '../../../lib/prisma'
import { requireEditingPermission } from '../../../middleware/auth'
import { deleteMultipleImages } from '../../../lib/cloudinary'

async function handler(req, res) {
  const { cardId } = req.query

  if (!cardId) {
    return res.status(400).json({ error: 'ID de card requerido' })
  }

  if (req.method === 'PUT') {
    // Actualizar card (código existente...)
    try {
      const { title, description, image1, image2, image3 } = req.body

      if (!title || title.trim().length === 0) {
        return res.status(400).json({ error: 'El título es obligatorio' })
      }

      if (!description || description.trim().length === 0) {
        return res.status(400).json({ error: 'La descripción es obligatoria' })
      }

      const existingCard = await prisma.card.findFirst({
        where: {
          id: cardId,
          userId: req.user.id,
        },
      })

      if (!existingCard) {
        return res.status(404).json({ error: 'Card no encontrada' })
      }

      const updatedCard = await prisma.card.update({
        where: { id: cardId },
        data: {
          title: title.trim(),
          description: description.trim(),
          image1: image1 || null,
          image2: image2 || null,
          image3: image3 || null,
        },
      })

      res.status(200).json({
        message: 'Card actualizada exitosamente',
        card: updatedCard,
      })
    } catch (error) {
      console.error('Update card error:', error)
      res.status(500).json({ error: 'Error interno del servidor' })
    }
  } 
  else if (req.method === 'DELETE') {
    // Eliminar card con mejora en Cloudinary
    try {
      const existingCard = await prisma.card.findFirst({
        where: {
          id: cardId,
          userId: req.user.id,
        },
      })

      if (!existingCard) {
        return res.status(404).json({ error: 'Card no encontrada' })
      }

      // Recopilar todas las URLs de imágenes para eliminar
      const imagesToDelete = []
      if (existingCard.image1) imagesToDelete.push(existingCard.image1)
      if (existingCard.image2) imagesToDelete.push(existingCard.image2)
      if (existingCard.image3) imagesToDelete.push(existingCard.image3)

      console.log(`Eliminando card ${cardId} con ${imagesToDelete.length} imágenes`)

      // Eliminar imágenes de Cloudinary de forma asíncrona
      if (imagesToDelete.length > 0) {
        try {
          const deletionResults = await deleteMultipleImages(imagesToDelete)
          console.log('Resultados de eliminación de Cloudinary:', deletionResults)
          
          // Contar éxitos y errores
          const successful = deletionResults.filter(r => r.result?.result === 'ok').length
          const notFound = deletionResults.filter(r => r.result?.result === 'not found').length
          const errors = deletionResults.filter(r => r.result?.result === 'error').length
          
          console.log(`Cloudinary cleanup: ${successful} eliminadas, ${notFound} no encontradas, ${errors} errores`)
        } catch (cloudinaryError) {
          console.error('Error eliminando imágenes de Cloudinary:', cloudinaryError)
          // Continuar con la eliminación de la card aunque falle Cloudinary
        }
      }

      // Marcar como inactiva en la base de datos
      await prisma.card.update({
        where: { id: cardId },
        data: { isActive: false },
      })

      res.status(200).json({
        message: 'Card eliminada exitosamente',
        imagesDeleted: imagesToDelete.length,
      })
    } catch (error) {
      console.error('Delete card error:', error)
      res.status(500).json({ error: 'Error interno del servidor' })
    }
  } 
  else {
    res.status(405).json({ error: 'Método no permitido' })
  }
}

export default requireEditingPermission(handler)