import prisma from '../../../lib/prisma'
import { verifyPassword, generateToken, checkEditingPermission } from '../../../lib/auth'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    const { email, password, storeName } = req.body

    console.log('🔐 [login] Intento de login:', { email, storeName })

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son obligatorios' })
    }

    // Buscar account
    const account = await prisma.account.findUnique({
      where: { email },
      include: {
        stores: storeName ? {
          where: { storeName }
        } : true
      }
    })

    console.log('👤 [login] Account encontrado:', account ? 'Sí' : 'No')
    if (account) {
      console.log('📦 [login] Stores del account:', account.stores?.length || 0)
      console.log('🏪 [login] Store names:', account.stores?.map(s => s.storeName))
    }

    if (!account) {
      console.error('❌ [login] Account no encontrado para email:', email)
      return res.status(401).json({ error: 'Credenciales inválidas' })
    }

    // Verificar contraseña
    console.log('🔑 [login] Verificando contraseña...')
    const isPasswordValid = await verifyPassword(password, account.password)
    console.log('🔑 [login] Contraseña válida:', isPasswordValid)

    if (!isPasswordValid) {
      console.error('❌ [login] Contraseña incorrecta para:', email)
      return res.status(401).json({ error: 'Credenciales inválidas' })
    }

    // Verificar si el email está verificado
    if (!account.isEmailVerified) {
      return res.status(403).json({ error: 'Email no verificado. Revisa tu bandeja de entrada.' })
    }

    // Obtener la tienda correcta
    let store
    if (storeName) {
      store = account.stores.find(s => s.storeName === storeName)
      if (!store) {
        return res.status(404).json({ error: 'Tienda no encontrada' })
      }
    } else {
      // Si no se especifica storeName, tomar la primera tienda
      store = account.stores[0]
      if (!store) {
        return res.status(404).json({ error: 'No tienes tiendas asociadas' })
      }
    }

    console.log('✅ [login] Usuario autenticado:', {
      email: account.email,
      storeName: store.storeName,
      storeId: store.id
    })

    // Generar token con el ID de la tienda
    const token = generateToken({ userId: store.id, storeName: store.storeName })

    // Verificar permisos de edición (usando datos de la store)
    const permissionCheck = checkEditingPermission(store)

    // Respuesta
    const response = {
      token,
      user: {
        id: store.id, // ✅ CRÍTICO: Devolver el ID de la Store, no del Account
        email: account.email,
        storeName: store.storeName,
        storeTitle: store.storeTitle,
        isEmailVerified: account.isEmailVerified,
        isEditingEnabled: store.isEditingEnabled,
        editingPermission: permissionCheck,
        planType: store.planType,
        isBlocked: account.isBlocked
      },
    }

    res.status(200).json(response)
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}