import { requireAuth } from '../../../middleware/auth'
import { renewUserPlan } from '../../../lib/planManager'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    // Verificar autenticación de admin
    const auth = await requireAuth(req, res, true)
    if (!auth) return

    const { userId, storeId } = req.body

    // Soportar tanto userId (legacy) como storeId (nuevo)
    const targetId = storeId || userId

    if (!targetId) {
      return res.status(400).json({ error: 'ID de tienda requerido' })
    }

    console.log(`=== RENEWING PLAN FOR STORE: ${targetId} ===`)

    // Usar la función del planManager (ahora trabaja con stores)
    const result = await renewUserPlan(targetId)

    if (!result.success) {
      return res.status(400).json({ error: result.error })
    }

    console.log(`✅ Plan renovado exitosamente: ${result.user.email}`)

    return res.status(200).json({
      message: 'Plan renovado exitosamente',
      user: {
        id: result.user.id,
        email: result.user.email,
        planEndDate: result.user.planEndDate,
        daysRemaining: result.user.daysRemaining
      }
    })

  } catch (error) {
    console.error('Renew plan error:', error)
    return res.status(500).json({ 
      error: 'Error renovando plan',
      details: error.message 
    })
  }
}