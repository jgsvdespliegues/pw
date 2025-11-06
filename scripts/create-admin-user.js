const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')
const prisma = new PrismaClient()

async function createAdminUser() {
  try {
    // Verificar si ya existe
    const existing = await prisma.user.findUnique({
      where: { email: 'admin@publica.com' }
    })

    if (existing) {
      // Si existe, solo actualizarlo a admin
      const updated = await prisma.user.update({
        where: { email: 'admin@publica.com' },
        data: {
          isAdmin: true,
          isEmailVerified: true,
          isEditingEnabled: true
        }
      })
      console.log('✅ Usuario existente convertido a admin:', updated.email)
    } else {
      // Crear nuevo usuario admin
      const hashedPassword = await bcrypt.hash('Admin123!', 10)
      
      const admin = await prisma.user.create({
        data: {
          email: 'admin@publica.com',
          password: hashedPassword,
          storeName: 'admin-publica-web',
          storeTitle: 'Administrador Publica Web',
          isAdmin: true,
          isEmailVerified: true,
          isEditingEnabled: true,
          planType: 'full',
          planEndDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 año
        }
      })
      
      console.log('✅ Usuario admin creado exitosamente')
      console.log('📧 Email: admin@publica.com')
      console.log('🔑 Password: Admin123!')
      console.log('🆔 ID:', admin.id)
    }
  } catch (error) {
    console.error('❌ Error:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

createAdminUser()