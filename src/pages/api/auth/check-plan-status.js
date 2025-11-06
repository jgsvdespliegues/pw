import { checkPlanStatus } from '../../../lib/planManager';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID requerido' });
    }

    console.log('🔍 [check-plan-status] Buscando store con ID:', userId)

    // checkPlanStatus ahora devuelve un Store con relación a Account
    const store = await checkPlanStatus(userId);

    console.log('📦 [check-plan-status] Store encontrado:', {
      id: store?.id,
      storeName: store?.storeName,
      planEndDate: store?.planEndDate,
      daysRemaining: store?.daysRemaining
    })

    if (!store) {
      return res.status(404).json({ error: 'Tienda no encontrada' });
    }

    const planInfo = {
      planType: store.planType,
      daysRemaining: store.daysRemaining,
      isExpired: store.daysRemaining <= 0,
      isBlocked: store.account?.isBlocked || false,
      planEndDate: store.planEndDate
    };

    console.log('📊 [check-plan-status] Plan info calculada:', planInfo)

    return res.status(200).json({
      success: true,
      planInfo,
      user: {
        id: store.id,
        email: store.account?.email || '',
        storeName: store.storeName,
        storeTitle: store.storeTitle,
        isBlocked: store.account?.isBlocked || false,
        isEditingEnabled: store.isEditingEnabled,
        daysRemaining: store.daysRemaining,
        planType: store.planType
      }
    });

  } catch (error) {
    console.error('Error al verificar plan:', error);
    return res.status(500).json({
      error: 'Error al verificar estado del plan',
      details: error.message
    });
  }
}