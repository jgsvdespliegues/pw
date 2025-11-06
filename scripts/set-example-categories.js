const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

// Asignaciones de ejemplo basadas en los nombres de las tiendas
const categoryMappings = {
  'mis-plantitas': 'hogar',
  'pepito-store': 'general',
  'la-bodega': 'alimentos',
  'el-viejito-hotmail': 'general',
  'el-matador': 'deportes'
}

async function setExampleCategories() {
  console.log('\n========================================')
  console.log('  ASIGNAR CATEGORÍAS DE EJEMPLO')
  console.log('========================================\n')

  try {
    let updated = 0

    for (const [storeName, category] of Object.entries(categoryMappings)) {
      try {
        const result = await prisma.user.update({
          where: { storeName: storeName },
          data: { storeCategory: category }
        })

        console.log(`✅ @${storeName} → ${category}`)
        updated++
      } catch (error) {
        if (error.code === 'P2025') {
          console.log(`⚠️  Tienda @${storeName} no encontrada, se omite`)
        } else {
          console.log(`❌ Error al actualizar @${storeName}: ${error.message}`)
        }
      }
    }

    console.log(`\n✅ ${updated} tiendas actualizadas con categorías de ejemplo`)

    // Mostrar distribución actualizada
    const distribution = await prisma.user.groupBy({
      by: ['storeCategory'],
      _count: true
    })

    console.log('\n📊 Distribución de categorías actualizada:\n')
    distribution.forEach(({ storeCategory, _count }) => {
      console.log(`   ${(storeCategory || 'sin categoría').padEnd(20)} → ${_count} tienda(s)`)
    })

  } catch (error) {
    console.error('\n❌ Error:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

setExampleCategories()
