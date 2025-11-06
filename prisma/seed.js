const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...')

  // Crear administrador principal si no existe
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@publica.com'
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'

  const existingAdmin = await prisma.admin.findUnique({
    where: { email: adminEmail },
  })

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(adminPassword, 12)
    
    const admin = await prisma.admin.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
      },
    })
    
    console.log('✅ Administrador creado:', admin.email)
  } else {
    console.log('ℹ️  Administrador ya existe:', existingAdmin.email)
  }

  // Crear usuario de ejemplo para testing (opcional)
  const testUserEmail = 'test@example.com'
  const existingTestUser = await prisma.user.findUnique({
    where: { email: testUserEmail },
  })

  if (!existingTestUser) {
    const hashedPassword = await bcrypt.hash('test123', 12)
    
    const testUser = await prisma.user.create({
      data: {
        email: testUserEmail,
        password: hashedPassword,
        storeName: 'tienda-ejemplo',
        storeTitle: 'Tienda de Ejemplo',
        storeDescription: 'Esta es una tienda de ejemplo para mostrar las funcionalidades',
        isEmailVerified: true,
        isEditingEnabled: true,
        editingEnabledAt: new Date(),
        instagramUrl: 'tienda_ejemplo',
        whatsappNumber: '5491123456789',
      },
    })

    // Crear algunas cards de ejemplo
    await prisma.card.createMany({
      data: [
        {
          userId: testUser.id,
          title: 'Producto Premium',
          description: 'Este es un producto premium de alta calidad. Perfecto para quienes buscan lo mejor del mercado. Incluye garantía extendida y servicio post-venta.',
          order: 1,
        },
        {
          userId: testUser.id,
          title: 'Servicio Profesional',
          description: 'Ofrecemos servicios profesionales con años de experiencia en el sector. Trabajamos con los mejores materiales y herramientas del mercado.',
          order: 2,
        },
      ],
    })

    console.log('✅ Usuario de ejemplo creado:', testUser.email)
    console.log('✅ Cards de ejemplo creadas')
  } else {
    console.log('ℹ️  Usuario de ejemplo ya existe:', existingTestUser.email)
  }

  console.log('✨ Seed completado exitosamente!')
}

main()
  .catch((e) => {
    console.error('❌ Error en el seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })