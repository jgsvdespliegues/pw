import prisma from '../../../lib/prisma'
import { requireAuth } from '../../../middleware/auth'
import { v2 as cloudinary } from 'cloudinary'

// Configurar Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    // Verificar autenticación de admin
    const auth = await requireAuth(req, res, true)
    if (!auth) return

    const { userId, deleteType } = req.body

    if (!userId || !deleteType) {
      return res.status(400).json({ error: 'Faltan parámetros requeridos' })
    }

    console.log(`🗑️ Procesando eliminación tipo: ${deleteType} para usuario: ${userId}`)

    // Obtener usuario con sus cards
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        cards: true
      }
    })

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }

    // ✅ PROTECCIÓN: No permitir eliminar admin
    if (user.isAdmin) {
      return res.status(403).json({ error: 'No se puede eliminar el usuario administrador' })
    }

    let imagesDeleted = 0
    let cardsDeleted = 0

    // Eliminar imágenes de Cloudinary
    if (user.cards.length > 0) {
      console.log(`📸 Eliminando ${user.cards.length} imágenes de Cloudinary...`)
      
      for (const card of user.cards) {
        // Intentar eliminar las 3 imágenes posibles
        const imageFields = ['image1', 'image2', 'image3']
        
        for (const field of imageFields) {
          const imageUrl = card[field]
          if (imageUrl) {
            try {
              // Extraer public_id de la URL de Cloudinary
              const urlParts = imageUrl.split('/')
              const publicIdWithExtension = urlParts[urlParts.length - 1]
              const publicId = publicIdWithExtension.split('.')[0]
              
              await cloudinary.uploader.destroy(publicId)
              imagesDeleted++
              console.log(`✅ Imagen eliminada: ${publicId}`)
            } catch (error) {
              console.error(`❌ Error eliminando imagen ${field}:`, error)
            }
          }
        }
      }
    }

    if (deleteType === 'deactivate') {
      // ✅ ACTUALIZADO: Desactivar usuario Y eliminar cards de la BD
      console.log(`🔒 Desactivando usuario y eliminando ${user.cards.length} cards de la BD...`)
      
      // Primero eliminar las cards
      const deletedCards = await prisma.card.deleteMany({
        where: { userId: userId }
      })
      cardsDeleted = deletedCards.count
      console.log(`✅ Cards eliminadas de la BD: ${cardsDeleted}`)

      // Luego desactivar el usuario
      await prisma.user.update({
        where: { id: userId },
        data: {
          isBlocked: true,
          isEditingEnabled: false,
          editingExpiresAt: null,
        }
      })

      console.log(`✅ Usuario desactivado: ${user.email}`)

      return res.status(200).json({
        message: 'Usuario desactivado y limpiado exitosamente',
        imagesDeleted,
        cardsDeleted,
        userId: user.id,
        email: user.email
      })

    } else if (deleteType === 'hard_delete') {
      // ✅ ELIMINACIÓN COMPLETA: Eliminar cards y luego usuario
      console.log(`💥 Eliminación completa del usuario: ${user.email}`)

      // Las cards se eliminan automáticamente por CASCADE en el schema
      await prisma.user.delete({
        where: { id: userId }
      })

      cardsDeleted = user.cards.length

      console.log(`✅ Usuario eliminado completamente: ${user.email}`)

      return res.status(200).json({
        message: 'Usuario eliminado completamente',
        imagesDeleted,
        cardsDeleted,
        userId: user.id,
        email: user.email
      })
    } else {
      return res.status(400).json({ error: 'Tipo de eliminación inválido' })
    }

  } catch (error) {
    console.error('Error en delete-user:', error)
    return res.status(500).json({ 
      error: 'Error al procesar la eliminación',
      details: error.message 
    })
  }
}