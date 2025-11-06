import prisma from './prisma';

/**
 * Calcula los días restantes de un plan
 * @param {Date} planEndDate - Fecha de finalización del plan
 * @returns {number} - Días restantes (mínimo 0)
 */
export function calculateDaysRemaining(planEndDate) {
  // Si no hay fecha de fin, el plan aún no ha iniciado
  if (!planEndDate) return -1;  // ← -1 indica "no iniciado"
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const end = new Date(planEndDate);
  end.setHours(0, 0, 0, 0);
  
  const diffTime = end - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return Math.max(0, diffDays);
}

/**
 * Verifica si un plan ha expirado
 * @param {Date} planEndDate - Fecha de finalización del plan
 * @returns {boolean}
 */
export function isPlanExpired(planEndDate) {
  return calculateDaysRemaining(planEndDate) <= 0;
}

/**
 * Verifica y actualiza el estado del plan de una tienda
 * @param {string} storeId - ID de la tienda (o userId legacy)
 * @returns {Object} - Tienda actualizada con días restantes
 */
export async function checkPlanStatus(storeId) {
  const store = await prisma.store.findUnique({
    where: { id: storeId },
    include: {
      account: {
        select: {
          isBlocked: true
        }
      }
    }
  });

  if (!store) return null;

  const daysRemaining = calculateDaysRemaining(store.planEndDate);

  // Si el plan expiró y la cuenta no está bloqueada, desactivar edición
  if (daysRemaining <= 0 && !store.account.isBlocked) {
    await prisma.store.update({
      where: { id: storeId },
      data: {
        isEditingEnabled: false
      }
    });

    // Bloquear la cuenta
    await prisma.account.update({
      where: { id: store.accountId },
      data: { isBlocked: true }
    });

    return { ...store, account: { isBlocked: true }, daysRemaining: 0 };
  }

  return { ...store, daysRemaining };
}

/**
 * Renueva el plan de una tienda agregando 30 días
 * @param {string} storeId - ID de la tienda (o userId legacy)
 * @returns {Object} - Tienda actualizada con resultado
 */
export async function renewUserPlan(storeId) {
  try {
    const store = await prisma.store.findUnique({
      where: { id: storeId },
      include: {
        account: {
          select: {
            id: true,
            email: true
          }
        }
      }
    });

    if (!store) {
      return { success: false, error: 'Tienda no encontrada' };
    }

    const today = new Date();
    let newEndDate;

    // Si el plan ya expiró o no tiene fecha, comenzar desde hoy
    if (!store.planEndDate || isPlanExpired(store.planEndDate)) {
      newEndDate = new Date(today);
      newEndDate.setDate(newEndDate.getDate() + 30);
    } else {
      // Si el plan está activo, agregar 30 días desde la fecha actual de fin
      newEndDate = new Date(store.planEndDate);
      newEndDate.setDate(newEndDate.getDate() + 30);
    }

    const daysRemaining = calculateDaysRemaining(newEndDate);

    // Actualizar la tienda
    const updatedStore = await prisma.store.update({
      where: { id: storeId },
      data: {
        planEndDate: newEndDate,
        isEditingEnabled: true,
        planType: 'full' // Cambiar a full si era free
      },
      include: {
        account: {
          select: {
            email: true
          }
        }
      }
    });

    // Desbloquear la cuenta si estaba bloqueada
    await prisma.account.update({
      where: { id: store.accountId },
      data: { isBlocked: false }
    });

    return {
      success: true,
      user: {
        ...updatedStore,
        id: updatedStore.id,
        email: updatedStore.account.email,
        daysRemaining
      }
    };

  } catch (error) {
    console.error('Error al renovar plan:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Calcula la fecha de finalización según el tipo de plan
 * @param {string} planType - 'free' o 'full'
 * @returns {Date}
 */
export function calculatePlanEndDate(planType) {
  const planDays = planType === 'free' ? 7 : 30;
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + planDays);
  return endDate;
}

/**
 * Obtiene información del plan de forma legible
 * @param {Object} user - Usuario con información de plan
 * @returns {Object}
 */
export function getPlanInfo(user) {
  const daysRemaining = calculateDaysRemaining(user.planEndDate);
  const isExpired = daysRemaining <= 0;
  const planLabel = user.planType === 'free' ? 'Gratuito (7 días)' : 'Full (30 días)';
  
  return {
    planType: user.planType,
    planLabel,
    daysRemaining,
    isExpired,
    isBlocked: user.isBlocked,
    planEndDate: user.planEndDate,
    maxCards: user.planType === 'free' ? 3 : Infinity
  };
}