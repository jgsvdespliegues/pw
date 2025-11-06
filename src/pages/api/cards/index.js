import prisma from '../../../lib/prisma'
import jwt from 'jsonwebtoken'

async function handler(req, res) {
  try {
    // ✅ Autenticación manual (funciona para GET y POST)
    const token = req.headers.authorization?.replace('Bearer ', '')

    if (!token) {
      return res.status(401).json({ error: 'No autorizado' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    })

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }

    // Agregar usuario al request
    req.user = user

    // ========================================
    // GET - LISTAR CARDS (SIN VALIDAR PERMISOS)
    // ========================================
    if (req.method === 'GET') {
      console.log('📋 GET /api/cards - Usuario:', user.email, 'ID:', user.id)

      const cards = await prisma.card.findMany({
        where: { 
          userId: user.id,
          isActive: true,
        },
        orderBy: {
          order: 'asc',
        },
      })

      console.log('✅ Cards encontradas:', cards.length)

      return res.status(200).json(cards)
    }

    // ========================================
    // POST - CREAR CARD (VALIDAR PERMISOS)
    // ========================================
    if (req.method === 'POST') {
      console.log('➕ POST /api/cards - Usuario:', user.email, 'Plan:', user.planType)

      // ✅ Validar permisos de edición
      if (!user.isEditingEnabled) {
        return res.status(403).json({
          error: 'Permisos insuficientes',
          message: 'No tienes permisos de edición activos. Contacta al administrador.',
          canEdit: false
        })
      }

      const { title, description, image1, image2, image3 } = req.body

      // Validaciones
      if (!title || title.trim().length === 0) {
        return res.status(400).json({ error: 'El título es obligatorio' })
      }

      if (!description || description.trim().length === 0) {
        return res.status(400).json({ error: 'La descripción es obligatoria' })
      }

      // ✅ Verificar límite según el plan
      const cardCount = await prisma.card.count({
        where: { 
          userId: user.id,
          isActive: true,
        },
      })

      // ✅ Límite dinámico: 3 para FREE, 10 para FULL
      const maxCards = user.planType === 'free' ? 3 : 10

      console.log(`📊 Cards actuales: ${cardCount}/${maxCards}`)

      if (cardCount >= maxCards) {
        return res.status(403).json({ 
          error: 'Límite alcanzado',
          message: user.planType === 'free' 
            ? `Alcanzaste el límite de ${maxCards} cards del plan FREE. Actualiza a plan FULL para crear más.`
            : `Alcanzaste el límite máximo de ${maxCards} cards. Elimina una card para crear otra.`,
          currentCards: cardCount,
          maxCards: maxCards,
          planType: user.planType
        })
      }

      // Obtener el siguiente número de orden
      const lastCard = await prisma.card.findFirst({
        where: { userId: user.id },
        orderBy: { order: 'desc' },
      })

      const nextOrder = lastCard ? lastCard.order + 1 : 1

      // Crear la card
      const newCard = await prisma.card.create({
        data: {
          userId: user.id,
          title: title.trim(),
          description: description.trim(),
          image1: image1 || null,
          image2: image2 || null,
          image3: image3 || null,
          order: nextOrder,
        },
      })

      console.log('✅ Card creada:', newCard.id)

      return res.status(201).json({
        message: 'Card creada exitosamente',
        card: newCard,
      })
    }

    // Método no permitido
    return res.status(405).json({ error: 'Método no permitido' })

  } catch (error) {
    console.error('❌ Error en /api/cards:', error)
    return res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    })
  }
}

export default handler