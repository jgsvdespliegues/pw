import jwt from 'jsonwebtoken'
import prisma from '../lib/prisma'
import { calculateDaysRemaining } from '../lib/planManager'

const JWT_SECRET = process.env.JWT_SECRET || 'tu-super-secreto-jwt-key-cambiar-en-produccion'

// ==========================================
// FUNCIÓN CORE: Autenticación y Validación
// ==========================================
export async function requireAuth(req, res, requireAdmin = false) {
  try {
    // Obtener token del header Authorization
    const authHeader = req.headers.authorization
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        error: 'No autorizado',
        message: 'Token no proporcionado' 
      })
    }

    const token = authHeader.substring(7)

    // Verificar token
    let decoded
    try {
      decoded = jwt.verify(token, JWT_SECRET)
    } catch (error) {
      return res.status(401).json({ 
        error: 'Token inválido',
        message: 'El token ha expirado o es inválido' 
      })
    }

    // Soportar tanto userId como adminId
    const userId = decoded.userId || decoded.adminId
    
    if (!userId) {
      return res.status(401).json({
        error: 'Token inválido',
        message: 'El token no contiene ID de usuario'
      })
    }

    // Verificar si es admin
    if (requireAdmin) {
      const admin = await prisma.user.findUnique({
        where: { id: userId },
        select: { 
          id: true, 
          email: true, 
          isAdmin: true 
        }
      })

      if (!admin || !admin.isAdmin) {
        return res.status(403).json({ 
          error: 'Acceso denegado',
          message: 'Usuario no es administrador' 
        })
      }

      return { 
        id: admin.id,          // ✅ Agregado
        userId: admin.id, 
        email: admin.email,
        isAdmin: true 
      }
    }

    // Para usuarios regulares, verificar estado completo del plan
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        storeName: true,
        storeTitle: true,
        isEmailVerified: true,
        isEditingEnabled: true,
        isAdmin: true,
        isBlocked: true,
        planType: true,
        planStartDate: true,
        planEndDate: true,
        editingEnabledAt: true,
        editingExpiresAt: true
      }
    })

    if (!user) {
      return res.status(404).json({ 
        error: 'Usuario no encontrado',
        message: 'El usuario asociado al token no existe' 
      })
    }

    // Verificar si el usuario está bloqueado
    if (user.isBlocked) {
      return res.status(403).json({
        error: 'Cuenta bloqueada',
        message: 'Tu cuenta ha sido bloqueada. Contacta al administrador.',
        isBlocked: true
      })
    }

    // Calcular días restantes y verificar expiración
    const daysRemaining = calculateDaysRemaining(user.planEndDate)

    // Si el plan expiró
    if (daysRemaining <= 0) {
      return {
        id: user.id,           // ✅ Agregado
        userId: user.id,
        email: user.email,
        storeName: user.storeName,
        storeTitle: user.storeTitle,
        isEmailVerified: user.isEmailVerified,
        isEditingEnabled: false,
        isAdmin: user.isAdmin,
        isBlocked: user.isBlocked,
        planType: user.planType,
        planEndDate: user.planEndDate,
        daysRemaining: daysRemaining,
        isPlanExpired: true,
        canEdit: false,
        message: 'Tu plan ha expirado. Contáctanos para renovar.'
      }
    }

    // Verificar límites del plan FREE
    if (user.planType === 'free') {
      const cardCount = await prisma.card.count({
        where: { 
          userId: user.id,
          isActive: true
        }
      })

      const canEdit = cardCount < 3 && user.isEditingEnabled

      return {
        id: user.id,           // ✅ Agregado
        userId: user.id,
        email: user.email,
        storeName: user.storeName,
        storeTitle: user.storeTitle,
        isEmailVerified: user.isEmailVerified,
        isEditingEnabled: canEdit,
        isAdmin: user.isAdmin,
        isBlocked: user.isBlocked,
        planType: user.planType,
        planEndDate: user.planEndDate,
        daysRemaining: daysRemaining,
        isPlanExpired: false,
        canEdit: canEdit,
        cardCount: cardCount,
        maxCards: 3,
        isFreePlanLimitReached: cardCount >= 3
      }
    }

    // Usuario FULL con plan activo
    return {
      id: user.id,           // ✅ Agregado
      userId: user.id,
      email: user.email,
      storeName: user.storeName,
      storeTitle: user.storeTitle,
      isEmailVerified: user.isEmailVerified,
      isEditingEnabled: user.isEditingEnabled,
      isAdmin: user.isAdmin,
      isBlocked: user.isBlocked,
      planType: user.planType,
      planEndDate: user.planEndDate,
      daysRemaining: daysRemaining,
      isPlanExpired: false,
      canEdit: user.isEditingEnabled
    }

  } catch (error) {
    console.error('Auth middleware error:', error)
    return res.status(500).json({ 
      error: 'Error de autenticación',
      message: 'Error interno del servidor' 
    })
  }
}

// ==========================================
// MIDDLEWARE WRAPPERS
// ==========================================

/**
 * Middleware: Requiere autenticación básica
 * Uso: export default withAuth(handler)
 */
export function withAuth(handler) {
  return async (req, res) => {
    const authData = await requireAuth(req, res, false)
    
    if (!authData || res.headersSent) {
      return
    }

    req.user = authData
    return handler(req, res)
  }
}

/**
 * Middleware: Requiere permisos de EDICIÓN
 * Valida que el usuario pueda editar contenido
 * Uso: export default requireEditingPermission(handler)
 */
export function requireEditingPermission(handler) {
  return async (req, res) => {
    const authData = await requireAuth(req, res, false)
    
    if (!authData || res.headersSent) {
      return
    }

    // Verificar permisos de edición
    if (!canUserEdit(authData)) {
      let errorMessage = 'No tienes permisos de edición'

      if (authData.isBlocked) {
        errorMessage = 'Tu cuenta está bloqueada. Contacta al administrador.'
      } else if (authData.isPlanExpired) {
        errorMessage = 'Tu plan ha expirado. Renueva tu suscripción para continuar editando.'
      } else if (!authData.isEmailVerified) {
        errorMessage = 'Debes verificar tu email antes de editar contenido.'
      } else if (authData.isFreePlanLimitReached) {
        errorMessage = 'Alcanzaste el límite de 3 cards del plan FREE. Actualiza a plan FULL para crear más.'
      }

      return res.status(403).json({
        error: 'Permisos insuficientes',
        message: errorMessage,
        canEdit: false,
        ...authData
      })
    }

    req.user = authData
    return handler(req, res)
  }
}

/**
 * Middleware: Requiere permisos de ADMIN
 * Uso: export default requireAdminAuth(handler)
 */
export function requireAdminAuth(handler) {
  return async (req, res) => {
    const authData = await requireAuth(req, res, true)
    
    if (!authData || res.headersSent) {
      return
    }

    req.user = authData
    return handler(req, res)
  }
}

// ==========================================
// HELPER FUNCTIONS
// ==========================================

export function canUserEdit(authData) {
  if (authData.isAdmin) return true
  if (authData.isBlocked) return false
  if (authData.isPlanExpired) return false
  if (authData.isFreePlanLimitReached) return false
  if (!authData.isEditingEnabled) return false
  if (!authData.isEmailVerified) return false
  return true
}

export function canCreateCard(authData, currentCardCount) {
  if (!canUserEdit(authData)) return false

  if (authData.planType === 'free') {
    return currentCardCount < 3
  }

  return true
}

// Export default para compatibilidad
export default requireAuth