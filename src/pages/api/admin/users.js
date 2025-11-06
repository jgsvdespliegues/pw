import prisma from '../../../lib/prisma'
import { requireAuth } from '../../../middleware/auth'
import { calculateDaysRemaining } from '../../../lib/planManager'

async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    const auth = await requireAuth(req, res, true)
    if (!auth) return
    
    if (!auth.isAdmin) {
      return res.status(403).json({ error: 'No autorizado' })
    }

    // Obtener todos los accounts con sus stores
    const accounts = await prisma.account.findMany({
      include: {
        stores: {
          include: {
            cards: {
              select: {
                id: true
              }
            },
            _count: {
              select: {
                cards: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Formatear datos - crear un "usuario" por cada store (para mantener compatibilidad con el dashboard)
    const formattedUsers = accounts.flatMap(account => {
      return account.stores.map(store => {
        const daysRemaining = calculateDaysRemaining(store.planEndDate)

        // ✅ DEBUG: Log para ver datos
        console.log(`Account: ${account.email}, Store: @${store.storeName}, isAdmin: ${account.isAdmin}`)

        return {
          id: account.id, // ID del account (para operaciones de admin)
          storeId: store.id, // ID de la tienda específica
          email: account.email,
          storeName: store.storeName,
          storeTitle: store.storeTitle,
          storeUrl: `/${store.storeName}`,
          isEmailVerified: account.isEmailVerified,
          isEditingEnabled: store.isEditingEnabled,
          editingEnabledAt: store.editingEnabledAt,
          editingExpiresAt: store.editingExpiresAt,
          createdAt: store.createdAt,
          cardsCount: store.cards.length,

          // Campos de plan (de la tienda)
          planType: store.planType || 'full',
          planStartDate: store.planStartDate,
          planEndDate: store.planEndDate,
          daysRemaining: daysRemaining,
          isBlocked: account.isBlocked || false,

          // ✅ CRÍTICO: isAdmin del account
          isAdmin: account.isAdmin === true,

          // ✅ NUEVO: Campo de solicitud de upgrade pendiente (de la tienda)
          upgradeRequestPending: store.upgradeRequestPending || false,

          // Datos de facturación (del account)
          nombre: account.nombre || null,
          apellido: account.apellido || null,
          telefono: account.telefono || null,
          dniCuit: account.dniCuit || null,
          condicionIva: account.condicionIva || null,
          razonSocial: account.razonSocial || null,
          domicilio: account.domicilio || null,
        }
      })
    })

    // ✅ DEBUG: Log resumen
    const adminCount = formattedUsers.filter(u => u.isAdmin).length
    const pendingUpgrades = formattedUsers.filter(u => u.upgradeRequestPending).length
    console.log(`✅ Total usuarios: ${formattedUsers.length}, Admins: ${adminCount}, Solicitudes pendientes: ${pendingUpgrades}`)
    
    return res.status(200).json(formattedUsers)

  } catch (error) {
    console.error('❌ Error fetching users:', error)
    return res.status(500).json({ 
      error: 'Error al obtener usuarios',
      details: error.message 
    })
  }
}

export default handler