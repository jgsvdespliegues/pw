const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function verifyCategories() {
  console.log('\n========================================')
  console.log('  VERIFICACIÓN DE CATEGORÍAS')
  console.log('========================================\n')

  try {
    // Contar total de usuarios
    const totalUsers = await prisma.user.count()
    console.log(`📊 Total de usuarios en la base de datos: ${totalUsers}\n`)

    if (totalUsers === 0) {
      console.log('⚠️  No hay usuarios en la base de datos.\n')
      return
    }

    // Obtener distribución de categorías
    const users = await prisma.user.findMany({
      select: {
        storeName: true,
        storeTitle: true,
        storeCategory: true,
        isEmailVerified: true,
        isBlocked: true
      }
    })

    // Agrupar por categoría
    const categoryDistribution = {}
    let verifiedCount = 0
    let blockedCount = 0

    users.forEach(user => {
      const category = user.storeCategory || 'sin categoría'
      categoryDistribution[category] = (categoryDistribution[category] || 0) + 1

      if (user.isEmailVerified) verifiedCount++
      if (user.isBlocked) blockedCount++
    })

    console.log('📊 Distribución de categorías:\n')
    Object.entries(categoryDistribution).forEach(([category, count]) => {
      const percentage = ((count / totalUsers) * 100).toFixed(1)
      console.log(`   ${category.padEnd(20)} → ${count} tiendas (${percentage}%)`)
    })

    console.log('\n📋 Estado de las tiendas:\n')
    console.log(`   ✅ Verificadas: ${verifiedCount}`)
    console.log(`   ❌ Bloqueadas: ${blockedCount}`)
    console.log(`   🔓 Activas para directorio: ${verifiedCount - blockedCount}`)

    console.log('\n📝 Primeras 5 tiendas:\n')
    users.slice(0, 5).forEach((user, index) => {
      const status = user.isEmailVerified ? '✅' : '❌'
      const blocked = user.isBlocked ? '🚫' : '  '
      console.log(`   ${index + 1}. ${status}${blocked} @${user.storeName} - ${user.storeCategory || 'sin categoría'}`)
    })

    console.log('\n✅ Verificación completada exitosamente!')

  } catch (error) {
    console.error('\n❌ Error:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

verifyCategories()
