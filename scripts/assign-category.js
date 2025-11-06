const { PrismaClient } = require('@prisma/client')
const readline = require('readline')

const prisma = new PrismaClient()

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

function question(query) {
  return new Promise(resolve => rl.question(query, resolve))
}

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

async function assignCategory() {
  console.log('\n========================================')
  console.log('  ASIGNAR CATEGORÍA A UNA TIENDA')
  console.log('========================================\n')

  try {
    // Listar todas las tiendas
    const stores = await prisma.user.findMany({
      select: {
        storeName: true,
        storeTitle: true,
        storeCategory: true
      },
      orderBy: {
        storeName: 'asc'
      }
    })

    if (stores.length === 0) {
      console.log('❌ No hay tiendas en la base de datos.\n')
      rl.close()
      return
    }

    console.log('📋 Tiendas disponibles:\n')
    stores.forEach((store, index) => {
      const category = store.storeCategory || 'sin categoría'
      console.log(`   ${(index + 1).toString().padStart(2)}. @${store.storeName.padEnd(25)} → ${category}`)
    })

    console.log('\n📂 Categorías disponibles:\n')
    Object.entries(CATEGORIES).forEach(([key, value], index) => {
      console.log(`   ${(index + 1).toString().padStart(2)}. ${key.padEnd(15)} → ${value}`)
    })

    // Solicitar nombre de la tienda
    const storeName = await question('\n🏪 Ingresa el nombre de la tienda (sin @): ')

    // Verificar que la tienda existe
    const store = stores.find(s => s.storeName === storeName.trim())
    if (!store) {
      console.log('\n❌ Tienda no encontrada.')
      rl.close()
      return
    }

    console.log(`\n✅ Tienda encontrada: ${store.storeTitle}`)
    console.log(`   Categoría actual: ${store.storeCategory || 'sin categoría'}`)

    // Solicitar nueva categoría
    const newCategory = await question('\n📂 Ingresa el código de la nueva categoría: ')

    // Verificar que la categoría existe
    if (!CATEGORIES[newCategory.trim()]) {
      console.log('\n❌ Categoría no válida.')
      rl.close()
      return
    }

    // Confirmar cambio
    const confirmation = await question(`\n¿Confirmas cambiar a "${CATEGORIES[newCategory.trim()]}"? (Si/No): `)

    if (confirmation.trim().toLowerCase() !== 'si' && confirmation.trim().toLowerCase() !== 's') {
      console.log('\n❌ Operación cancelada.')
      rl.close()
      return
    }

    // Actualizar la tienda
    await prisma.user.update({
      where: { storeName: storeName.trim() },
      data: { storeCategory: newCategory.trim() }
    })

    console.log(`\n✅ ¡Categoría actualizada exitosamente!`)
    console.log(`   @${storeName.trim()} → ${CATEGORIES[newCategory.trim()]}`)

    // Mostrar distribución actualizada
    const distribution = await prisma.user.groupBy({
      by: ['storeCategory'],
      _count: true
    })

    console.log('\n📊 Distribución de categorías actualizada:\n')
    distribution.forEach(({ storeCategory, _count }) => {
      const categoryName = CATEGORIES[storeCategory] || storeCategory || 'sin categoría'
      console.log(`   ${categoryName.padEnd(30)} → ${_count} tienda(s)`)
    })

    console.log('\n========================================\n')

  } catch (error) {
    console.error('\n❌ Error:', error.message)
  } finally {
    await prisma.$disconnect()
    rl.close()
  }
}

assignCategory()
