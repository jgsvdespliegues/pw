const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function setAdmin() {
  try {
    const admin = await prisma.user.update({
      where: {
        id: 'cmfvszelw0000w5xg0vxt5vcb'
      },
      data: {
        isAdmin: true
      }
    })
    
    console.log('✅ Usuario convertido a admin:', admin.email)
    console.log('📧 Email:', admin.email)
    console.log('🏪 Tienda:', admin.storeName)
  } catch (error) {
    console.error('❌ Error:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

setAdmin()