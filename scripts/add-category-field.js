const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

// Categorías disponibles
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

async function addCategoryField() {
  console.log('\n========================================')
  console.log('  AGREGAR CAMPO DE CATEGORÍA')
  console.log('========================================\n')

  try {
    // Este script se ejecutará DESPUÉS de correr la migración de Prisma
    console.log('✅ El campo storeCategory ha sido agregado al schema.')
    console.log('\n📋 Categorías disponibles:')

    Object.entries(CATEGORIES).forEach(([key, value]) => {
      console.log(`   - ${key}: ${value}`)
    })

    console.log('\n⚠️  IMPORTANTE: Debes ejecutar la migración de Prisma primero:')
    console.log('   npx prisma migrate dev --name add-store-category')
    console.log('\n💡 Todas las tiendas existentes tendrán la categoría "general" por defecto.')
    console.log('   Los usuarios podrán cambiar su categoría desde el panel de administración.')

  } catch (error) {
    console.error('\n❌ Error:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

addCategoryField()
