const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function resetUserPlan() {
  try {
    // Buscar el usuario por email
    const user = await prisma.user.findUnique({
      where: { email: 'vsvsjg0@gmail.com' }
    })

    if (!user) {
      console.log('❌ Usuario no encontrado')
      return
    }

    console.log('👤 Usuario encontrado:', user.email)
    console.log('📋 Plan actual:', user.planType)
    console.log('📅 Fecha fin anterior:', user.planEndDate)
    console.log('⏰ Días restantes anteriores:', calculateDays(user.planEndDate))

    // Calcular nueva fecha de fin (7 días desde HOY)
    const today = new Date()
    const planDays = user.planType === 'free' ? 7 : 30
    const newEndDate = new Date(today)
    newEndDate.setDate(newEndDate.getDate() + planDays)

    // Actualizar usuario
    await prisma.user.update({
      where: { id: user.id },
      data: {
        planStartDate: today,
        planEndDate: newEndDate,
        isBlocked: false,
        isEditingEnabled: true
      }
    })

    console.log('\n✅ ¡Usuario actualizado correctamente!')
    console.log('📅 Nueva fecha inicio:', today.toISOString().split('T')[0])
    console.log('📅 Nueva fecha fin:', newEndDate.toISOString().split('T')[0])
    console.log('⏰ Días restantes:', planDays)
    console.log('\n🔄 Recarga el panel admin para ver los cambios')
    
  } catch (error) {
    console.error('❌ Error:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

function calculateDays(endDate) {
  if (!endDate) return 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const end = new Date(endDate)
  end.setHours(0, 0, 0, 0)
  const diff = Math.ceil((end - today) / (1000 * 60 * 60 * 24))
  return Math.max(0, diff)
}

resetUserPlan()