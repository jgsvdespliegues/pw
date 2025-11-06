const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function assignMascotasCategory() {
  console.log('\n========================================')
  console.log('  ASIGNAR CATEGORÍA MASCOTAS')
  console.log('========================================\n')

  try {
    // Cambiar la tienda "mis-plantitas" a categoría "mascotas"
    const result = await prisma.user.update({
      where: { storeName: 'mis-plantitas' },
      data: { storeCategory: 'mascotas' }
    })

    console.log('✅ Categoría actualizada exitosamente!')
    console.log(`   Tienda: ${result.storeTitle}`)
    console.log(`   @${result.storeName}`)
    console.log(`   Categoría: mascotas → Mascotas\n`)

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

    console.log('\n========================================\n')

  } catch (error) {
    if (error.code === 'P2025') {
      console.log('❌ Tienda "mis-plantitas" no encontrada.')
      console.log('   Intenta con otra tienda existente.\n')
    } else {
      console.error('❌ Error:', error.message)
    }
  } finally {
    await prisma.$disconnect()
  }
}

assignMascotasCategory()
