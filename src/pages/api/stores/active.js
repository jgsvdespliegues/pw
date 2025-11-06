import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const ITEMS_PER_PAGE = 12

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    // Obtener parámetros de query
    const { page = '1', category = 'all' } = req.query
    const currentPage = parseInt(page)
    const skip = (currentPage - 1) * ITEMS_PER_PAGE

    // Construir filtros para Store (vinculado a Account verificado y no bloqueado)
    const whereClause = {
      account: {
        isEmailVerified: true,
        isBlocked: false,
      }
    }

    // Agregar filtro de categoría si no es "all"
    if (category !== 'all' && category) {
      whereClause.storeCategory = category
    }

    // Contar total de tiendas con los filtros aplicados
    const totalStores = await prisma.store.count({
      where: whereClause
    })

    // Calcular total de páginas
    const totalPages = Math.ceil(totalStores / ITEMS_PER_PAGE)

    // Obtener tiendas con paginación
    const stores = await prisma.store.findMany({
      where: whereClause,
      select: {
        storeName: true,
        storeTitle: true,
        storeDescription: true,
        storeCategory: true,
        headerImage: true,
        planType: true,
        createdAt: true,
        instagramUrl: true,
        facebookUrl: true,
        whatsappNumber: true,
        websiteUrl: true,
        cards: {
          where: {
            isActive: true
          },
          select: {
            id: true,
            image1: true
          },
          take: 1,
          orderBy: {
            order: 'asc'
          }
        },
        _count: {
          select: {
            cards: {
              where: {
                isActive: true
              }
            }
          }
        }
      },
      orderBy: [
        {
          planType: 'desc' // Mostrar primero las tiendas FULL
        },
        {
          createdAt: 'desc' // Luego por fecha de creación
        }
      ],
      skip: skip,
      take: ITEMS_PER_PAGE
    })

    // Formatear los datos para el frontend
    const formattedStores = stores.map(store => ({
      storeName: store.storeName,
      storeTitle: store.storeTitle,
      storeDescription: store.storeDescription || 'Tienda digital',
      storeCategory: store.storeCategory || 'general',
      headerImage: store.headerImage,
      planType: store.planType,
      createdAt: store.createdAt,
      productsCount: store._count.cards,
      previewImage: store.cards[0]?.image1 || null,
      socialMedia: {
        instagram: store.instagramUrl,
        facebook: store.facebookUrl,
        whatsapp: store.whatsappNumber,
        website: store.websiteUrl
      }
    }))

    return res.status(200).json({
      success: true,
      stores: formattedStores,
      pagination: {
        currentPage: currentPage,
        totalPages: totalPages,
        totalStores: totalStores,
        itemsPerPage: ITEMS_PER_PAGE,
        hasNextPage: currentPage < totalPages,
        hasPreviousPage: currentPage > 1
      }
    })

  } catch (error) {
    console.error('Error al obtener tiendas activas:', error)
    return res.status(500).json({
      error: 'Error al obtener las tiendas',
      details: error.message
    })
  } finally {
    await prisma.$disconnect()
  }
}
