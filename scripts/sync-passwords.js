import prisma from '../src/lib/prisma.js'

async function syncPasswords() {
  try {
    console.log('🔐 Sincronizando contraseñas de User legacy a Account...\n')

    // Obtener todos los Users legacy
    const users = await prisma.user.findMany()

    console.log(`📊 Total de usuarios legacy con contraseña: ${users.length}\n`)

    let syncedCount = 0
    let skippedCount = 0
    let errorCount = 0

    for (const user of users) {
      try {
        // Buscar el Account correspondiente
        const account = await prisma.account.findUnique({
          where: { email: user.email }
        })

        if (!account) {
          console.log(`⏭️  Saltando ${user.email} - No existe Account`)
          skippedCount++
          continue
        }

        // Comparar los hashes de contraseña
        if (account.password === user.password) {
          console.log(`✅ ${user.email} - Contraseñas ya sincronizadas`)
          skippedCount++
          continue
        }

        // Actualizar la contraseña del Account con la del User legacy
        await prisma.account.update({
          where: { id: account.id },
          data: {
            password: user.password
          }
        })

        console.log(`🔄 ${user.email} - Contraseña sincronizada`)
        syncedCount++

      } catch (error) {
        console.error(`❌ Error sincronizando ${user.email}:`, error.message)
        errorCount++
      }
    }

    console.log('\n' + '='.repeat(50))
    console.log('📊 RESUMEN DE SINCRONIZACIÓN:')
    console.log(`   ✅ Contraseñas sincronizadas: ${syncedCount}`)
    console.log(`   ⏭️  Ya estaban sincronizadas: ${skippedCount}`)
    console.log(`   ❌ Errores: ${errorCount}`)
    console.log('='.repeat(50))

  } catch (error) {
    console.error('❌ Error en sincronización:', error)
  } finally {
    await prisma.$disconnect()
  }
}

syncPasswords()
