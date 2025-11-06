const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function resetPlanDates() {
  try {
    // Resetear fechas de usuarios que NO tienen permisos habilitados
    const usersToReset = await prisma.user.findMany({
      where: {
        isEditingEnabled: false
      }
    })

    console.log(`📋 Reseteando fechas de ${usersToReset.length} usuarios sin permisos`)

    for (const user of usersToReset) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          planStartDate: null,
          planEndDate: null
        }
      })
      console.log(`✅ ${user.email} - Fechas reseteadas (plan iniciará al habilitar permisos)`)
    }

    console.log('\n🎉 Proceso completado')

  } catch (error) {
    console.error('❌ Error:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

resetPlanDates()