import { requireAuth } from '../../../middleware/auth'
import prisma from '../../../lib/prisma'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    const auth = await requireAuth(req, res, true)
    if (!auth) return

    const { userId, storeId, enable } = req.body

    // Soportar tanto userId (legacy/accountId) como storeId
    const targetStoreId = storeId || userId

    if (!targetStoreId || typeof enable !== 'boolean') {
      return res.status(400).json({ error: 'Datos inválidos' })
    }

    // Buscar la tienda con su account
    const store = await prisma.store.findUnique({
      where: { id: targetStoreId },
      include: {
        account: {
          select: {
            email: true,
            isEmailVerified: true
          }
        }
      }
    })

    if (!store) {
      return res.status(404).json({ error: 'Tienda no encontrada' })
    }

    // VALIDACIÓN: No permitir habilitar si el email no está verificado
    if (enable && !store.account.isEmailVerified) {
      return res.status(400).json({
        error: 'No se puede habilitar permisos sin verificación de email',
        reason: 'EMAIL_NOT_VERIFIED'
      })
    }

    let updateData = {
      isEditingEnabled: enable,
      editingEnabledAt: enable ? new Date() : null,
      editingExpiresAt: enable ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) : null
    }

    // Si se están HABILITANDO permisos por primera vez
    if (enable && !store.planStartDate) {
      const now = new Date()
      const planDays = store.planType === 'free' ? 7 : 30
      const endDate = new Date(now)
      endDate.setDate(endDate.getDate() + planDays)

      updateData = {
        ...updateData,
        planStartDate: now,
        planEndDate: endDate
      }

      console.log(`🚀 Iniciando plan ${store.planType.toUpperCase()} para ${store.account.email}`)
      console.log(`   Tienda: @${store.storeName}`)
      console.log(`   Inicio: ${now.toLocaleDateString()}`)
      console.log(`   Fin: ${endDate.toLocaleDateString()}`)
      console.log(`   Días: ${planDays}`)
    }

    // Actualizar tienda
    const updatedStore = await prisma.store.update({
      where: { id: targetStoreId },
      data: updateData,
      include: {
        account: {
          select: {
            email: true
          }
        }
      }
    })

    return res.status(200).json({
      message: enable ? 'Permisos habilitados - Plan iniciado' : 'Permisos deshabilitados',
      user: {
        id: updatedStore.id,
        email: updatedStore.account.email,
        isEditingEnabled: updatedStore.isEditingEnabled,
        planStartDate: updatedStore.planStartDate,
        planEndDate: updatedStore.planEndDate
      }
    })

  } catch (error) {
    console.error('Enable editing error:', error)
    return res.status(500).json({ 
      error: 'Error actualizando permisos',
      details: error.message 
    })
  }
}