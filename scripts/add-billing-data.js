// scripts/add-billing-data.js
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function addBillingData() {
  try {
    console.log('🔧 Agregando datos de facturación por defecto...')
    
    // Obtener usuarios sin datos de facturación
    const usersWithoutBilling = await prisma.user.findMany({
      where: {
        OR: [
          { nombre: null },
          { apellido: null },
          { telefono: null },
          { dniCuit: null }
        ]
      }
    })
    
    console.log(`📊 Usuarios sin datos completos: ${usersWithoutBilling.length}`)
    
    // Actualizar cada usuario
    for (const user of usersWithoutBilling) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          nombre: user.nombre || 'Pendiente',
          apellido: user.apellido || 'Pendiente',
          telefono: user.telefono || 'Sin registrar',
          dniCuit: user.dniCuit || 'Sin registrar',
          condicionIva: user.condicionIva || 'Consumidor Final',
          razonSocial: user.razonSocial || 'CF',
          domicilio: user.domicilio || 'Sin registrar'
        }
      })
      
      console.log(`✅ Usuario actualizado: ${user.email}`)
    }
    
    console.log('✅ Migración completada')
    
  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

addBillingData()