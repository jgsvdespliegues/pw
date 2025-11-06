const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function swapCategories() {
  console.log('\n========================================')
  console.log('  INTERCAMBIAR CATEGORÍAS')
  console.log('========================================\n')

  try {
    // Cambiar pepito-store a mascotas
    const pepitoStore = await prisma.user.update({
      where: { storeName: 'pepito-store' },
      data: { storeCategory: 'mascotas' }
    })

    console.log('✅ @pepito-store actualizado')
    console.log(`   Tienda: ${pepitoStore.storeTitle}`)
    console.log(`   Categoría: general → mascotas\n`)

    // Cambiar mis-plantitas a general
    const misPlantitas = await prisma.user.update({
      where: { storeName: 'mis-plantitas' },
      data: { storeCategory: 'general' }
    })

    console.log('✅ @mis-plantitas actualizado')
    console.log(`   Tienda: ${misPlantitas.storeTitle}`)
    console.log(`   Categoría: mascotas → general\n`)

    // Mostrar distribución actualizada
    const distribution = await prisma.user.groupBy({
      by: ['storeCategory'],
      _count: true
    })

    const CATEGORIES = {
      'ropa': 'Ropa y Moda',
      'tecnologia': 'Tecnología',
      'alimentos': 'Alimentos y Bebidas',
      'hogar': 'Hogar y Decoración',
      'belleza': 'Belleza y Cuidado Personal',
      'deportes': 'Deportes y Fitness',
      'mascotas': 'Mascotas',
      'juguetes': 'Juguetes y Niños',
      'libros': 'Libros y Educación',
      'arte': 'Arte y Manualidades',
      'servicios': 'Servicios',
      'general': 'General'
    }

    console.log('📊 Distribución de categorías actualizada:\n')
    distribution.forEach(({ storeCategory, _count }) => {
      const categoryName = CATEGORIES[storeCategory] || storeCategory || 'sin categoría'
      console.log(`   ${categoryName.padEnd(30)} → ${_count} tienda(s)`)
    })

    // Listar todas las tiendas con sus categorías
    const allStores = await prisma.user.findMany({
      select: {
        storeName: true,
        storeTitle: true,
        storeCategory: true
      },
      orderBy: {
        storeName: 'asc'
      }
    })

    console.log('\n📋 Todas las tiendas:\n')
    allStores.forEach((store) => {
      const categoryName = CATEGORIES[store.storeCategory] || store.storeCategory || 'sin categoría'
      const icon = store.storeCategory === 'mascotas' ? '🐾' : store.storeCategory === 'deportes' ? '⚽' : store.storeCategory === 'alimentos' ? '🍔' : '📦'
      console.log(`   ${icon} @${store.storeName.padEnd(25)} → ${categoryName}`)
    })

    console.log('\n✅ Cambios realizados exitosamente!')
    console.log('\n========================================\n')

  } catch (error) {
    console.error('\n❌ Error:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

swapCategories()
