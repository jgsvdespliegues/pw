// scripts/fix-admin-field.js
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function fixAdminField() {
  try {
    console.log('🔧 Actualizando campo isAdmin...')
    
    // Obtener todos los usuarios
    const users = await prisma.user.findMany()
    
    console.log(`📊 Total usuarios: ${users.length}`)
    
    // Actualizar SOLO el usuario admin
    const adminEmail = 'admin@publica.com' // ✅ CAMBIA ESTO por el email de tu admin
    
    const updatedAdmin = await prisma.user.updateMany({
      where: {
        email: adminEmail
      },
      data: {
        isAdmin: true
      }
    })
    
    console.log(`✅ Admin actualizado: ${updatedAdmin.count}`)
    
    // Asegurar que todos los demás sean false
    const updatedUsers = await prisma.user.updateMany({
      where: {
        email: {
          not: adminEmail
        }
      },
      data: {
        isAdmin: false
      }
    })
    
    console.log(`✅ Usuarios normales actualizados: ${updatedUsers.count}`)
    
    // Verificar
    const admins = await prisma.user.findMany({
      where: { isAdmin: true },
      select: { email: true, isAdmin: true }
    })
    
    console.log('👤 Admins en la BD:', admins)
    
  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

fixAdminField()